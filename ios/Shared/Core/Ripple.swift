import Foundation

/// Everything in `ripples.json`, which `Tools/export-content.mjs` writes from the web app.
struct RippleLibrary: Codable {
    struct Section: Codable, Identifiable, Hashable {
        let id: String
        let title: String
    }

    let sections: [Section]
    let ripples: [Ripple]

    func ripple(_ id: String?) -> Ripple? {
        guard let id else { return nil }
        return ripples.first { $0.id == id }
    }

    /// The same Ripple the website shows on the same local date.
    func today(_ date: Date = .now, calendar: Calendar = .current) -> Ripple {
        let days = Day.number(date, calendar: calendar) - Self.rotationStart
        let count = ripples.count
        return ripples[((days % count) + count) % count]
    }

    /// 12 December 2026, as in `todayRip()` in js/ripples.js.
    private static let rotationStart = Day.number(year: 2026, month: 12, day: 12)
}

struct Ripple: Codable, Identifiable, Hashable {
    let id: String
    let number: Int
    let title: String
    let theme: String
    let section: String
    /// "|" marks a phrase break.
    let lines: [String]
    let memo: String
    /// Start and end of each line in the narration, in seconds.
    let timings: [[Double]]
    let duration: Double
    let art: Art
    let autumnArt: Art?

    struct Art: Codable, Hashable {
        struct Lantern: Codable, Hashable {
            let image: String
            /// Left, top, width and height, in percent of the painting.
            let box: [Double]
            let pivot: Double
        }

        let image: String
        let thumb: String
        /// Horizontal point of interest, 0 to 1.
        let focus: Double
        /// The quiet part of the painting where text can sit, 0 to 1.
        let text: [Double]
        /// Centre x, centre y and width, in percent of the painting.
        let glow: [Double]?
        let lantern: Lantern?
        let steam: Bool
    }

    var narrationFile: String { "audio/\(id)-bella.mp3" }
    var about: String { "about \(Int(duration.rounded())) seconds" }

    func art(in season: Season) -> Art {
        season == .autumn ? (autumnArt ?? art) : art
    }

    func phrases(_ line: Int) -> [String] {
        lines[line].split(separator: "|").map(String.init)
    }

    /// The line being spoken at `time`, or nil in the pauses between lines.
    func line(at time: Double) -> Int? {
        for i in timings.indices.reversed() {
            let start = timings[i][0], end = timings[i][1]
            let next = i + 1 < timings.count ? timings[i + 1][0] : duration
            if time >= start - 0.25, time < min(end + 1.3, next - 0.45) { return i }
            if time >= start { return nil }
        }
        return nil
    }
}

enum Season: String, CaseIterable, Codable {
    case spring, summer, autumn, winter

    static func current(_ date: Date = .now, calendar: Calendar = .current) -> Season {
        let p = calendar.dateComponents([.month, .day], from: date)
        switch (p.month ?? 1) * 100 + (p.day ?? 1) {
        case 320..<621: return .spring
        case 621..<922: return .summer
        case 922..<1221: return .autumn
        default: return .winter
        }
    }
}

/// Whole local days, so that daylight saving never shifts a date.
enum Day {
    private static let utc: Calendar = {
        var c = Calendar(identifier: .gregorian)
        c.timeZone = TimeZone(secondsFromGMT: 0)!
        return c
    }()

    static func parts(_ date: Date, calendar: Calendar) -> (year: Int, month: Int, day: Int) {
        var gregorian = Calendar(identifier: .gregorian)
        gregorian.timeZone = calendar.timeZone
        let p = gregorian.dateComponents([.year, .month, .day], from: date)
        return (p.year!, p.month!, p.day!)
    }

    static func number(year: Int, month: Int, day: Int) -> Int {
        let date = utc.date(from: DateComponents(year: year, month: month, day: day))!
        return Int((date.timeIntervalSince1970 / 86_400).rounded())
    }

    static func number(_ date: Date, calendar: Calendar = .current) -> Int {
        let p = parts(date, calendar: calendar)
        return number(year: p.year, month: p.month, day: p.day)
    }

    /// 20270101, the key the website uses to choose the day's memory.
    static func key(_ date: Date, calendar: Calendar = .current) -> Int {
        let p = parts(date, calendar: calendar)
        return p.year * 10_000 + p.month * 100 + p.day
    }
}
