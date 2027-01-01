import Foundation

/// The Garden lives in a folder shared by the app and its widget. Nothing leaves the phone.
enum GardenFile {
    static let group = "group.dev.workers.beinghere.awake"

    private static let folder: URL = {
        let manager = FileManager.default
        // Without the App Group (an unsigned build), the app still works; the widget then shows today's Ripple.
        let base = manager.containerURL(forSecurityApplicationGroupIdentifier: group)
            ?? manager.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        let folder = base.appendingPathComponent("Garden", isDirectory: true)
        try? manager.createDirectory(at: folder.appendingPathComponent("photos"), withIntermediateDirectories: true)
        return folder
    }()

    private static var file: URL { folder.appendingPathComponent("garden.json") }

    /// Throws when a garden exists but cannot be read, so that it is never mistaken for an empty one and overwritten.
    static func read() throws -> Garden {
        guard FileManager.default.fileExists(atPath: file.path) else { return Garden() }
        return try JSONDecoder().decode(Garden.self, from: Data(contentsOf: file))
    }

    static func write(_ garden: Garden) throws {
        try JSONEncoder().encode(garden).write(to: file, options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
    }

    static func photo(_ id: String) -> URL { folder.appendingPathComponent("photos/\(id).jpg") }
}

/// The season chosen in Settings, so that the widget can wear the same colours.
enum SharedSettings {
    static let defaults = UserDefaults(suiteName: GardenFile.group) ?? .standard
    static let seasonKey = "season"

    static func season(_ date: Date = .now) -> Season {
        defaults.string(forKey: seasonKey).flatMap(Season.init) ?? .current(date)
    }
}
