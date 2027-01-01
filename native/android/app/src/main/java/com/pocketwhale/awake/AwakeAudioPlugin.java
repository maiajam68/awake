package com.pocketwhale.awake;

import android.content.ComponentName;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;

import androidx.annotation.NonNull;
import androidx.media3.common.MediaItem;
import androidx.media3.common.MediaMetadata;
import androidx.media3.common.PlaybackException;
import androidx.media3.common.Player;
import androidx.media3.exoplayer.ExoPlayer;
import androidx.media3.session.MediaController;
import androidx.media3.session.SessionToken;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.common.util.concurrent.ListenableFuture;
import com.google.common.util.concurrent.MoreExecutors;

import java.util.ArrayList;
import java.util.List;

/**
 * JavaScript side: window.Capacitor.Plugins.AwakeAudio (wrapped by js/native.js so the app can
 * treat it like an audio element). Narration goes through a MediaController bound to
 * PlaybackService; the music pad is driven on the service's second player.
 *
 * Events: "state" {time, duration, playing, ended, reason} on every change and about 4x a second
 * while playing.
 */
@CapacitorPlugin(name = "AwakeAudio")
public class AwakeAudioPlugin extends Plugin {
    private final Handler main = new Handler(Looper.getMainLooper());
    private final List<Runnable> pending = new ArrayList<>();
    private ListenableFuture<MediaController> future;
    private MediaController controller;

    private String musicUrl = null;
    private float musicVolume = 0f;
    private boolean inForeground = true;
    private boolean ended = false;

    private final Runnable ticker = new Runnable() {
        @Override public void run() {
            if (controller != null && controller.isPlaying()) {
                emit("tick");
                main.postDelayed(this, 250);
            }
        }
    };

    // ---------- connection ----------

    @Override
    public void load() {
        main.post(this::connect);
    }

    private void connect() {
        if (future != null) return;
        SessionToken token = new SessionToken(getContext(), new ComponentName(getContext(), PlaybackService.class));
        future = new MediaController.Builder(getContext(), token).buildAsync();
        future.addListener(() -> {
            try {
                controller = future.get();
            } catch (Exception e) {
                future = null;
                return;
            }
            controller.addListener(new Player.Listener() {
                @Override public void onIsPlayingChanged(boolean isPlaying) {
                    if (isPlaying) { ended = false; main.removeCallbacks(ticker); main.post(ticker); }
                    emit(isPlaying ? "playing" : "paused");
                    if (!isPlaying) updateMusic();
                }
                @Override public void onPlaybackStateChanged(int state) {
                    if (state == Player.STATE_ENDED) { ended = true; emit("ended"); updateMusic(); }
                    else if (state == Player.STATE_READY) emit("ready");
                }
                @Override public void onPlayerError(@NonNull PlaybackException error) {
                    JSObject o = state("error");
                    o.put("error", error.getErrorCodeName());
                    notifyListeners("state", o);
                }
            });
            List<Runnable> run = new ArrayList<>(pending);
            pending.clear();
            for (Runnable r : run) r.run();
        }, MoreExecutors.directExecutor());
    }

    /** Run on the main thread once the player is connected. */
    private void whenReady(Runnable r) {
        main.post(() -> {
            if (controller != null) r.run();
            else { pending.add(r); connect(); }
        });
    }

    @Override
    protected void handleOnDestroy() {
        main.removeCallbacksAndMessages(null);
        if (future != null) MediaController.releaseFuture(future);
        future = null;
        controller = null;
        super.handleOnDestroy();
    }

    // ---------- helpers ----------

    /** Web paths like "audio/r2-bella.mp3?v=3" -> the copy bundled inside the app. */
    private static Uri assetUri(String path) {
        if (path == null) return null;
        if (path.startsWith("http://") || path.startsWith("https://")) {
            Uri u = Uri.parse(path);
            String host = u.getHost();
            if (host == null || !host.equals("localhost")) return u;
            path = u.getPath();
        }
        int q = path.indexOf('?');
        if (q >= 0) path = path.substring(0, q);
        while (path.startsWith("/") || path.startsWith("./")) path = path.startsWith("/") ? path.substring(1) : path.substring(2);
        return Uri.parse("asset:///public/" + path);
    }

    private JSObject state(String reason) {
        JSObject o = new JSObject();
        o.put("reason", reason);
        if (controller != null) {
            long d = controller.getDuration();
            o.put("time", Math.max(0, controller.getCurrentPosition()) / 1000.0);
            o.put("duration", d > 0 ? d / 1000.0 : 0);
            o.put("playing", controller.isPlaying());
            o.put("ended", ended);
        }
        return o;
    }

    private void emit(String reason) {
        notifyListeners("state", state(reason));
    }

    private void updateMusic() {
        PlaybackService s = PlaybackService.instance;
        if (s == null || s.music == null) return;
        ExoPlayer m = s.music;
        boolean narrating = controller != null && controller.isPlaying();
        boolean want = musicUrl != null && musicVolume > 0.001f && (inForeground || narrating);
        m.setVolume(musicVolume);
        if (want) {
            if (m.getMediaItemCount() == 0 || m.getCurrentMediaItem() == null
                    || !musicUrl.equals(m.getCurrentMediaItem().mediaId)) {
                m.setMediaItem(new MediaItem.Builder().setMediaId(musicUrl).setUri(assetUri(musicUrl)).build());
                m.prepare();
            }
            if (!m.getPlayWhenReady()) m.play();
        } else if (m.getPlayWhenReady()) {
            m.pause();
        }
    }

    // ---------- narration ----------

    @PluginMethod
    public void open(PluginCall call) {
        String url = call.getString("url");
        if (url == null) { call.reject("url required"); return; }
        String title = call.getString("title", "AWAKE");
        String artist = call.getString("artist", "AWAKE");
        String artwork = call.getString("artwork");
        whenReady(() -> {
            MediaMetadata.Builder md = new MediaMetadata.Builder().setTitle(title).setArtist(artist);
            if (artwork != null) md.setArtworkUri(assetUri(artwork));
            controller.setMediaItem(new MediaItem.Builder().setMediaId(url).setUri(assetUri(url)).setMediaMetadata(md.build()).build());
            controller.prepare();
            ended = false;
            emit("load");
            call.resolve();
        });
    }

    @PluginMethod
    public void clear(PluginCall call) {
        whenReady(() -> { controller.stop(); controller.clearMediaItems(); ended = false; emit("clear"); call.resolve(); });
    }

    @PluginMethod
    public void play(PluginCall call) {
        whenReady(() -> {
            if (controller.getPlaybackState() == Player.STATE_ENDED) controller.seekTo(0);
            controller.play();
            call.resolve();
        });
    }

    @PluginMethod
    public void pause(PluginCall call) {
        whenReady(() -> { controller.pause(); call.resolve(); });
    }

    @PluginMethod
    public void seek(PluginCall call) {
        double t = call.getDouble("time", 0.0);
        whenReady(() -> { controller.seekTo((long) (t * 1000)); ended = false; emit("seek"); call.resolve(); });
    }

    @PluginMethod
    public void setVoiceVolume(PluginCall call) {
        float v = call.getFloat("volume", 1f);
        whenReady(() -> { controller.setVolume(Math.max(0f, Math.min(1f, v))); call.resolve(); });
    }

    @PluginMethod
    public void setRate(PluginCall call) {
        float r = call.getFloat("rate", 1f);
        whenReady(() -> { controller.setPlaybackSpeed(r); call.resolve(); });
    }

    @PluginMethod
    public void getState(PluginCall call) {
        whenReady(() -> call.resolve(state("get")));
    }

    // ---------- music ----------

    /** {url: "audio/music-pad.mp3" | null, volume: 0..1} */
    @PluginMethod
    public void music(PluginCall call) {
        String url = call.getString("url");
        Float v = call.getFloat("volume");
        whenReady(() -> {
            musicUrl = url;
            if (v != null) musicVolume = Math.max(0f, Math.min(1f, v));
            updateMusic();
            call.resolve();
        });
    }

    // ---------- app in front / behind ----------

    @Override
    protected void handleOnPause() {
        inForeground = false;
        main.post(this::updateMusic);
        super.handleOnPause();
    }

    @Override
    protected void handleOnResume() {
        inForeground = true;
        main.post(() -> { updateMusic(); if (controller != null) emit("resume"); });
        super.handleOnResume();
    }
}
