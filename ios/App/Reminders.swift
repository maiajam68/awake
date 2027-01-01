import UserNotifications

/// Two optional daily notifications, scheduled on the phone itself.
enum Reminders {
    enum Kind: String, CaseIterable {
        case today, garden

        var title: String { self == .today ? "Today’s Ripple" : "From my garden" }
        var fallbackMinutes: Int { self == .today ? 8 * 60 + 30 : 19 * 60 + 30 }
    }

    /// iOS keeps at most 64 waiting notifications, so each kind is planned 30 days ahead and topped up whenever the app opens.
    private static let days = 30

    static func isOn(_ kind: Kind) -> Bool { Prefs.bool("remind-\(kind.rawValue)", false) }

    /// Minutes after midnight.
    static func minutes(_ kind: Kind) -> Int {
        UserDefaults.standard.object(forKey: "remind-\(kind.rawValue)-at") as? Int ?? kind.fallbackMinutes
    }

    /// Returns false when the person has notifications turned off for AWAKE.
    static func set(_ kind: Kind, on: Bool, minutes: Int) async -> Bool {
        if on {
            let allowed = (try? await UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound])) ?? false
            guard allowed else { return false }
        }
        Prefs.set("remind-\(kind.rawValue)", on)
        Prefs.set("remind-\(kind.rawValue)-at", minutes)
        return true
    }

    static func refresh(library: RippleLibrary, garden: Garden, now: Date = .now) {
        let center = UNUserNotificationCenter.current()
        let calendar = Calendar.current
        for kind in Kind.allCases {
            center.removePendingNotificationRequests(withIdentifiers: (0...days).map { "\(kind.rawValue)-\($0)" })
            guard isOn(kind) else { continue }
            let at = minutes(kind)
            var planned = 0
            for offset in 0...days where planned < days {
                guard let day = calendar.date(byAdding: .day, value: offset, to: now),
                      let time = calendar.date(bySettingHour: at / 60, minute: at % 60, second: 0, of: day), time > now
                else { continue }
                let thought = kind == .today ? Thought.today(library, time) : Thought.garden(garden, library, time)
                let content = UNMutableNotificationContent()
                content.title = thought.source == .garden ? "From your garden" : "Today’s Ripple"
                content.body = thought.text
                content.sound = .default
                content.threadIdentifier = kind.rawValue
                content.userInfo = ["link": thought.link.url.absoluteString]
                let when = calendar.dateComponents([.year, .month, .day, .hour, .minute], from: time)
                center.add(UNNotificationRequest(identifier: "\(kind.rawValue)-\(offset)", content: content,
                                                 trigger: UNCalendarNotificationTrigger(dateMatching: when, repeats: false)))
                planned += 1
            }
        }
    }
}
