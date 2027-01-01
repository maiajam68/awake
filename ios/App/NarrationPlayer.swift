import AVFoundation
import MediaPlayer
import UIKit

/// The narrated voice, the quiet music under it, and the controls on the lock screen.
@MainActor @Observable
final class NarrationPlayer: NSObject {
    private(set) var isPlaying = false
    private(set) var duration: Double = 0
    /// Set while a finger is on the bar.
    var scrubbing: Double?

    var soundOn = Prefs.bool("sound", true) { didSet { Prefs.set("sound", soundOn); applyLevels() } }
    var voice = Prefs.double("voice", 0.9) { didSet { Prefs.set("voice", voice); applyLevels() } }
    var music = Prefs.double("music", 0.5) { didSet { Prefs.set("music", music); applyLevels() } }

    @ObservationIgnored var onFinish: () -> Void = {}
    @ObservationIgnored private var narration: AVAudioPlayer?
    @ObservationIgnored private var musicPlayer: AVAudioPlayer?
    @ObservationIgnored private var effects: [String: AVAudioPlayer] = [:]
    @ObservationIgnored private var settle: Task<Void, Never>?
    @ObservationIgnored private var isBackground = false
    @ObservationIgnored private var hasFinished = false

    override init() {
        super.init()
        try? AVAudioSession.sharedInstance().setCategory(.ambient)
        let center = NotificationCenter.default
        center.addObserver(forName: AVAudioSession.interruptionNotification, object: nil, queue: .main) { [weak self] note in
            let type = note.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt
            guard type == AVAudioSession.InterruptionType.began.rawValue else { return }
            MainActor.assumeIsolated { self?.silence() }
        }
        center.addObserver(forName: AVAudioSession.routeChangeNotification, object: nil, queue: .main) { [weak self] note in
            // Headphones came out: never carry on aloud.
            let reason = note.userInfo?[AVAudioSessionRouteChangeReasonKey] as? UInt
            guard reason == AVAudioSession.RouteChangeReason.oldDeviceUnavailable.rawValue else { return }
            MainActor.assumeIsolated { self?.silence() }
        }
        addRemoteCommands()
    }

    var time: Double { scrubbing ?? (hasFinished ? duration : narration?.currentTime ?? 0) }

    func play(_ ripple: Ripple, art: Ripple.Art, from start: Double) {
        unload()
        guard let player = try? AVAudioPlayer(contentsOf: Resources.url(ripple.narrationFile)) else { return }
        player.delegate = self
        player.prepareToPlay()
        player.currentTime = start
        narration = player
        duration = player.duration
        var info: [String: Any] = [
            MPMediaItemPropertyTitle: ripple.title,
            MPMediaItemPropertyArtist: "AWAKE",
            MPMediaItemPropertyPlaybackDuration: player.duration,
        ]
        if let image = Picture.bundled(art.image, maxPixels: 900) {
            info[MPMediaItemPropertyArtwork] = MPMediaItemArtwork(boundsSize: image.size) { @Sendable _ in image }
        }
        MPNowPlayingInfoCenter.default().nowPlayingInfo = info
        resume()
    }

    func resume() {
        guard let narration else { return }
        settle?.cancel()
        if hasFinished { narration.currentTime = 0; hasFinished = false }
        // Playback, so the voice is heard with the silent switch on and carries on when the phone locks.
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .spokenAudio)
        try? AVAudioSession.sharedInstance().setActive(true)
        isPlaying = narration.play()
        applyLevels()
        updateNowPlaying()
    }

    func pause() {
        settle?.cancel()
        guard narration != nil else { return }
        narration?.pause()
        isPlaying = false
        if isBackground { musicPlayer?.pause() } else { applyLevels() }
        updateNowPlaying()
    }

    func toggle() { isPlaying ? pause() : resume() }

    func seek(to time: Double) {
        guard let narration else { return }
        settle?.cancel()
        hasFinished = false
        narration.currentTime = min(max(0, time), max(0, duration - 0.05))
        updateNowPlaying()
    }

    /// Lets go of the current Ripple, before another one opens.
    func unload() {
        settle?.cancel()
        narration?.stop()
        narration = nil
        isPlaying = false
        hasFinished = false
        scrubbing = nil
        MPNowPlayingInfoCenter.default().nowPlayingInfo = nil
        applyLevels()
    }

    /// Music while reading, unless something else is already playing on the phone.
    func startMusicForReading() {
        guard musicPlayer?.isPlaying != true, !AVAudioSession.sharedInstance().isOtherAudioPlaying else { return }
        try? AVAudioSession.sharedInstance().setCategory(.ambient)
        applyLevels(startMusic: true)
    }

    func leftForeground() {
        isBackground = true
        if !isPlaying { musicPlayer?.pause() }
    }

    func returnedToForeground() { isBackground = false }

    private func silence() {
        pause()
        musicPlayer?.pause()
    }

    // MARK: Levels

    private func applyLevels(startMusic: Bool = false) {
        narration?.volume = soundOn ? Float(voice) : 0
        let level = soundOn ? Float(music) * 0.55 * (isPlaying ? 0.62 : 1) : 0
        guard level > 0 else {
            musicPlayer?.pause()
            return
        }
        if (isPlaying || startMusic), musicPlayer?.isPlaying != true {
            if musicPlayer == nil {
                musicPlayer = try? AVAudioPlayer(contentsOf: Resources.url("audio/music-pad.mp3"))
                musicPlayer?.numberOfLoops = -1
            }
            musicPlayer?.volume = 0
            musicPlayer?.play()
        }
        musicPlayer?.setVolume(level, fadeDuration: 1.2)
    }

    func plip() { effect("plip", volume: 0.08) }
    func chime() { effect("chime", volume: 0.35) }

    private func effect(_ name: String, volume: Float) {
        guard soundOn else { return }
        if effects[name] == nil {
            effects[name] = Bundle.main.url(forResource: name, withExtension: "wav").flatMap { try? AVAudioPlayer(contentsOf: $0) }
        }
        effects[name]?.volume = volume
        effects[name]?.currentTime = 0
        effects[name]?.play()
    }

    // MARK: Lock screen

    private func updateNowPlaying() {
        guard let narration else { return }
        var info = MPNowPlayingInfoCenter.default().nowPlayingInfo ?? [:]
        info[MPNowPlayingInfoPropertyElapsedPlaybackTime] = narration.currentTime
        info[MPNowPlayingInfoPropertyPlaybackRate] = isPlaying ? 1.0 : 0.0
        MPNowPlayingInfoCenter.default().nowPlayingInfo = info
    }

    private func addRemoteCommands() {
        let center = MPRemoteCommandCenter.shared()
        func on(_ command: MPRemoteCommand, _ action: @escaping @MainActor (NarrationPlayer, MPRemoteCommandEvent) -> Void) {
            command.addTarget { [weak self] event in
                MainActor.assumeIsolated {
                    guard let self, self.narration != nil else { return .noActionableNowPlayingItem }
                    action(self, event)
                    return .success
                }
            }
        }
        on(center.playCommand) { player, _ in player.resume() }
        on(center.pauseCommand) { player, _ in player.pause() }
        on(center.togglePlayPauseCommand) { player, _ in player.toggle() }
        on(center.changePlaybackPositionCommand) { player, event in
            if let event = event as? MPChangePlaybackPositionCommandEvent { player.seek(to: event.positionTime) }
        }
    }

    fileprivate func finished() {
        hasFinished = true
        isPlaying = false
        updateNowPlaying()
        if isBackground { musicPlayer?.pause() } else { applyLevels() }
        settle = Task {
            try? await Task.sleep(for: .seconds(1.3))
            if !Task.isCancelled { onFinish() }
        }
    }
}

extension NarrationPlayer: AVAudioPlayerDelegate {
    nonisolated func audioPlayerDidFinishPlaying(_ player: AVAudioPlayer, successfully flag: Bool) {
        let id = ObjectIdentifier(player)
        Task { @MainActor in
            if let narration = self.narration, ObjectIdentifier(narration) == id { self.finished() }
        }
    }
}

enum Prefs {
    static func bool(_ key: String, _ fallback: Bool) -> Bool { UserDefaults.standard.object(forKey: key) as? Bool ?? fallback }
    static func double(_ key: String, _ fallback: Double) -> Double { UserDefaults.standard.object(forKey: key) as? Double ?? fallback }
    static func set(_ key: String, _ value: Any) { UserDefaults.standard.set(value, forKey: key) }
}
