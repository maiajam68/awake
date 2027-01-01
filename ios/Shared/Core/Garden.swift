import Foundation

/// One thing in the Garden: a thought kept from a Ripple, or a moment someone noticed.
struct GardenEntry: Codable, Identifiable, Hashable {
    enum Kind: String, Codable { case ripple, moment }

    var id: String = UUID().uuidString
    var at: Date = .now
    var kind: Kind
    /// The Ripple that was kept, or the one this moment followed.
    var rippleID: String?
    var text: String = ""
    var hasPhoto = false
}

struct Garden: Codable, Equatable {
    var entries: [GardenEntry] = []

    var newestFirst: [GardenEntry] { entries.sorted { $0.at > $1.at } }

    func kept(_ rippleID: String) -> GardenEntry? {
        newestFirst.first { $0.kind == .ripple && $0.rippleID == rippleID }
    }

    /// One earlier entry a day, the same one all day.
    func resurfaced(_ date: Date = .now, calendar: Calendar = .current) -> GardenEntry? {
        let today = Day.key(date, calendar: calendar)
        let older = entries.filter { Day.key($0.at, calendar: calendar) < today }.sorted { $0.at < $1.at }
        guard !older.isEmpty else { return nil }
        return older[Int(Self.hash(String(today)) % UInt32(older.count))]
    }

    /// What the Today screen, the widget and the evening notification bring back.
    func daily(_ date: Date = .now, calendar: Calendar = .current) -> GardenEntry? {
        let readable = Garden(entries: entries.filter { $0.kind == .ripple || !$0.text.isEmpty })
        return readable.resurfaced(date, calendar: calendar) ?? readable.newestFirst.first
    }

    func onThisDay(_ date: Date = .now, calendar: Calendar = .current) -> (entry: GardenEntry, label: String)? {
        let now = Day.parts(date, calendar: calendar)
        func match(_ year: Int, _ month: Int) -> GardenEntry? {
            entries.first { Day.parts($0.at, calendar: calendar) == (year, month, now.day) }
        }
        if let entry = match(now.year - 1, now.month) { return (entry, "A year ago today") }
        let month = now.month == 1 ? (now.year - 1, 12) : (now.year, now.month - 1)
        if let entry = match(month.0, month.1) { return (entry, "A month ago today") }
        return nil
    }

    /// On Sundays, the last seven days in order, once there is more than one thing to look back on.
    func week(_ date: Date = .now, calendar: Calendar = .current) -> [GardenEntry] {
        guard calendar.component(.weekday, from: date) == 1 else { return [] }
        let today = Day.number(date, calendar: calendar)
        let recent = entries
            .filter { (today - 6...today).contains(Day.number($0.at, calendar: calendar)) }
            .sorted { $0.at < $1.at }
        return recent.count >= 2 ? Array(recent.suffix(7)) : []
    }

    /// FNV-1a, matching js/garden.js.
    static func hash(_ string: String) -> UInt32 {
        string.utf8.reduce(2_166_136_261) { ($0 ^ UInt32($1)) &* 16_777_619 }
    }
}

enum Prompts {
    static let all = [
        "What did you notice?", "What sound did you hear today?", "Who made you smile?", "How was the light this morning?",
        "What did you taste today?", "What small kindness did you see?", "What was the sky doing today?", "What made you slow down?",
        "What surprised you today?", "What did you see on the way?", "What smell stayed with you?", "What did someone say today?",
        "What was quiet today?", "What did your hands do today?", "What made you laugh?", "What changed since yesterday?",
        "What was easy to miss today?", "Who did you think of today?", "What felt warm today?", "What were the trees doing?",
        "What did you hear in a pause?", "What did you enjoy today?", "What did an animal show you?", "How was your inner weather?",
        "What do you want to remember?",
    ]

    static func today(_ date: Date = .now, calendar: Calendar = .current) -> String {
        all[Day.number(date, calendar: calendar) % all.count]
    }
}

enum Ago {
    static func words(_ then: Date, now: Date = .now, calendar: Calendar = .current) -> String {
        let days = Day.number(now, calendar: calendar) - Day.number(then, calendar: calendar)
        switch days {
        case ...0: return "Earlier today"
        case 1: return "Yesterday"
        case 2..<7: return "\(days) days ago"
        case 7..<14: return "Last week"
        case 14..<31: return "\(Int((Double(days) / 7).rounded())) weeks ago"
        case 31..<60: return "Last month"
        case 60..<365: return "\(Int((Double(days) / 30.4).rounded())) months ago"
        default:
            let years = Int((Double(days) / 365).rounded())
            return years == 1 ? "A year ago" : "\(years) years ago"
        }
    }

    static func partOfDay(_ date: Date, calendar: Calendar = .current) -> String {
        switch calendar.component(.hour, from: date) {
        case 5..<12: return "morning"
        case 12..<17: return "afternoon"
        case 17..<21: return "evening"
        default: return "night"
        }
    }
}
