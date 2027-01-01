import SwiftUI
import WidgetKit

enum Screen: Hashable { case today, listening, reading, settled, library, garden }

/// What the moment sheet is writing.
enum MomentDraft: Identifiable, Hashable {
    case edit(GardenEntry)
    case noteOn(Ripple)
    case noticedAfter(Ripple)

    var id: String {
        switch self {
        case .edit(let e): return e.id
        case .noteOn(let r): return "note-\(r.id)"
        case .noticedAfter(let r): return "after-\(r.id)"
        }
    }
}

struct WaterRing: Identifiable {
    let id = UUID()
    let point: CGPoint
    let start: Date
    let radius: CGFloat
}

@MainActor @Observable
final class AppModel {
    static let shared = AppModel()

    let library = Resources.library
    let player = NarrationPlayer()

    private(set) var screen: Screen = .today
    private(set) var ripple: Ripple
    private(set) var garden = Garden()
    private(set) var rings: [WaterRing] = []
    private(set) var toast: String?
    private(set) var removed: GardenEntry?
    /// Counts up each time a Ripple is passed on; RootView plays the moment.
    private(set) var passedOn = 0

    var draft: MomentDraft?
    var showsSettings = false
    var showsGift = false
    /// nil follows the calendar.
    var chosenSeason: Season? {
        didSet {
            SharedSettings.defaults.set(chosenSeason?.rawValue, forKey: SharedSettings.seasonKey)
            WidgetCenter.shared.reloadAllTimelines()
        }
    }

    private var shownToday: Ripple
    private var gardenIsReadable = true
    private var toastTask: Task<Void, Never>?
    private var undoTask: Task<Void, Never>?

    private init() {
        let today = library.today()
        ripple = today
        shownToday = today
        chosenSeason = SharedSettings.defaults.string(forKey: SharedSettings.seasonKey).flatMap(Season.init)
        loadGarden()
        player.onFinish = { [weak self] in
            guard let self, self.screen == .listening else { return }
            self.go(.settled)
        }
    }

    // MARK: Moving around

    var today: Ripple { library.today() }
    var season: Season { chosenSeason ?? .current() }
    var palette: Palette { Palette(season) }
    var art: Ripple.Art { ripple.art(in: season) }

    var artAspect: CGFloat {
        Picture.bundled(art.image).map { $0.size.width / $0.size.height } ?? 1.5
    }

    func go(_ next: Screen) {
        guard next != screen else { return }
        if next != .listening { player.pause() }
        withAnimation(.easeInOut(duration: 0.8)) { screen = next }
    }

    func show(_ ripple: Ripple, on next: Screen = .today) {
        if ripple != self.ripple {
            player.unload()
            withAnimation(.easeInOut(duration: 1)) { self.ripple = ripple }
        }
        go(next)
    }

    func showToday() { show(today) }

    func listen() {
        go(.listening)
        player.play(ripple, art: art, from: 0)
    }

    func read() {
        go(.reading)
        player.startMusicForReading()
    }

    func open(_ link: DeepLink) {
        draft = nil
        showsSettings = false
        showsGift = false
        switch link {
        case .today: showToday()
        case .garden: go(.garden)
        case .ripple(let id): show(library.ripple(id) ?? today)
        }
    }

    /// The Ripple to suggest after this one.
    var next: Ripple {
        let all = library.ripples
        let i = all.firstIndex(of: ripple) ?? 0
        let following = all[(i + 1) % all.count]
        return following == today ? all[(i + 2) % all.count] : following
    }

    func becameActive() {
        player.returnedToForeground()
        if !gardenIsReadable { loadGarden() }
        // A new day while the app slept: move on only if yesterday's Ripple was simply waiting there.
        if today != shownToday {
            if screen == .today, ripple == shownToday { show(today) }
            shownToday = today
        }
        Reminders.refresh(library: library, garden: garden)
    }

    // MARK: Water

    func drop(at point: CGPoint) {
        rings.removeAll { Date.now.timeIntervalSince($0.start) > 6 }
        if rings.count >= 10 { rings.removeFirst() }
        rings.append(WaterRing(point: point, start: .now, radius: .random(in: 48...70)))
        player.plip()
        UIImpactFeedbackGenerator(style: .soft).impactOccurred(intensity: 0.5)
    }

    func didPassOn() {
        player.chime()
        passedOn += 1
    }

    func say(_ message: String) {
        toastTask?.cancel()
        withAnimation { toast = message }
        UIAccessibility.post(notification: .announcement, argument: message)
        toastTask = Task {
            try? await Task.sleep(for: .seconds(2.4))
            if !Task.isCancelled { withAnimation { toast = nil } }
        }
    }

    // MARK: Garden

    private func loadGarden() {
        do {
            garden = try GardenFile.read()
            gardenIsReadable = true
        } catch {
            gardenIsReadable = false
        }
    }

    @discardableResult
    private func save(_ changed: Garden) -> Bool {
        guard gardenIsReadable else {
            say("Your garden couldn’t be opened, so nothing was changed")
            return false
        }
        do { try GardenFile.write(changed) } catch {
            say("Couldn’t save on this device")
            return false
        }
        withAnimation { garden = changed }
        WidgetCenter.shared.reloadAllTimelines()
        Reminders.refresh(library: library, garden: garden)
        return true
    }

    func toggleKeep() {
        var changed = garden
        if garden.kept(ripple.id) != nil {
            let had = garden.entries.filter { $0.kind == .ripple && $0.rippleID == ripple.id }
            changed.entries.removeAll { $0.kind == .ripple && $0.rippleID == ripple.id }
            if save(changed) { say(had.contains { !$0.text.isEmpty } ? "Removed from your garden, with your note" : "Removed from your garden") }
        } else {
            changed.entries.append(GardenEntry(kind: .ripple, rippleID: ripple.id))
            if save(changed) { say("Kept in your garden") }
        }
    }

    /// Adds or replaces an entry. `photo` is nil to leave the photo as it is.
    @discardableResult
    func store(_ entry: GardenEntry, photo: PhotoChange = .unchanged, message: String) -> Bool {
        var entry = entry
        entry.text = entry.text.trimmingCharacters(in: .whitespacesAndNewlines)
        switch photo {
        case .unchanged: break
        case .removed: entry.hasPhoto = false
        case .new(let data):
            do { try data.write(to: GardenFile.photo(entry.id), options: .atomic) } catch {
                say("The photo couldn’t be saved on this device")
                return false
            }
            Picture.forgetAll() // the same file may have held another photo
            entry.hasPhoto = true
        }
        if entry.kind == .moment, entry.text.isEmpty, !entry.hasPhoto {
            remove(entry)
            return true
        }
        var changed = garden
        if let i = changed.entries.firstIndex(where: { $0.id == entry.id }) { changed.entries[i] = entry } else { changed.entries.append(entry) }
        guard save(changed) else { return false }
        if case .removed = photo { try? FileManager.default.removeItem(at: GardenFile.photo(entry.id)) }
        say(message)
        return true
    }

    func remove(_ entry: GardenEntry) {
        var changed = garden
        changed.entries.removeAll { $0.id == entry.id }
        guard changed != garden, save(changed) else { return }
        finishRemoval()
        withAnimation { removed = entry }
        undoTask = Task {
            try? await Task.sleep(for: .seconds(6))
            if !Task.isCancelled { finishRemoval() }
        }
    }

    func undoRemove() {
        guard let entry = removed else { return }
        undoTask?.cancel()
        var changed = garden
        changed.entries.append(entry)
        if save(changed) { withAnimation { removed = nil } }
    }

    private func finishRemoval() {
        undoTask?.cancel()
        if let old = removed, old.hasPhoto { try? FileManager.default.removeItem(at: GardenFile.photo(old.id)) }
        withAnimation { removed = nil }
    }
}

enum PhotoChange {
    case unchanged, removed
    case new(Data)
}
