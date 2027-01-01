package com.pocketwhale.awake;

import android.app.PendingIntent;
import android.content.Intent;

import androidx.annotation.Nullable;
import androidx.media3.common.AudioAttributes;
import androidx.media3.common.C;
import androidx.media3.common.Player;
import androidx.media3.exoplayer.ExoPlayer;
import androidx.media3.session.MediaSession;
import androidx.media3.session.MediaSessionService;

/**
 * Plays AWAKE's audio natively, so it keeps going with the screen locked and shows
 * play/pause on the lock screen and in the notification shade.
 *  - narration: the Ripple's voice. It owns the media session (lock-screen controls, audio focus,
 *    pauses when headphones are unplugged).
 *  - music: the quiet pad underneath, looping, without its own controls.
 */
public class PlaybackService extends MediaSessionService {
    static @Nullable PlaybackService instance;

    ExoPlayer narration;
    ExoPlayer music;
    private MediaSession session;

    @Override
    public void onCreate() {
        super.onCreate();
        narration = new ExoPlayer.Builder(this)
                .setAudioAttributes(new AudioAttributes.Builder()
                        .setUsage(C.USAGE_MEDIA)
                        .setContentType(C.AUDIO_CONTENT_TYPE_SPEECH)
                        .build(), /* handleAudioFocus= */ true)
                .setHandleAudioBecomingNoisy(true)
                .setWakeMode(C.WAKE_MODE_LOCAL)
                .build();
        music = new ExoPlayer.Builder(this)
                .setAudioAttributes(new AudioAttributes.Builder()
                        .setUsage(C.USAGE_MEDIA)
                        .setContentType(C.AUDIO_CONTENT_TYPE_MUSIC)
                        .build(), /* handleAudioFocus= */ false)
                .build();
        music.setRepeatMode(Player.REPEAT_MODE_ONE);

        Intent open = new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent pi = PendingIntent.getActivity(this, 0, open,
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        session = new MediaSession.Builder(this, narration).setSessionActivity(pi).build();
        instance = this;
    }

    @Nullable
    @Override
    public MediaSession onGetSession(MediaSession.ControllerInfo controllerInfo) {
        return session;
    }

    @Override
    public void onTaskRemoved(@Nullable Intent rootIntent) {
        // Swiped away from recents: keep playing only if a Ripple is actually playing.
        if (narration == null || !narration.getPlayWhenReady() || narration.getMediaItemCount() == 0) {
            if (music != null) music.pause();
            stopSelf();
        }
    }

    @Override
    public void onDestroy() {
        instance = null;
        if (session != null) session.release();
        if (narration != null) narration.release();
        if (music != null) music.release();
        session = null;
        narration = null;
        music = null;
        super.onDestroy();
    }
}
