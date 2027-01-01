import Foundation

/// A line the widget or a notification can show, and where a tap should lead.
struct Thought: Hashable {
    enum Source: Hashable { case today, garden, chosen }

    let text: String
    let caption: String
    let ripple: Ripple
    let source: Source
    let link: DeepLink
    /// True for the person's own words, which the system hides while the phone is locked if they ask it to.
    let isPersonal: Bool

    static func today(_ library: RippleLibrary, _ date: Date, calendar: Calendar = .current) -> Thought {
        let ripple = library.today(date, calendar: calendar)
        return Thought(text: ripple.memo, caption: ripple.title, ripple: ripple, source: .today, link: .ripple(ripple.id), isPersonal: false)
    }

    static func chosen(_ ripple: Ripple) -> Thought {
        Thought(text: ripple.memo, caption: ripple.title, ripple: ripple, source: .chosen, link: .ripple(ripple.id), isPersonal: false)
    }

    /// Something kept or noticed. Until the Garden has anything in it, today's Ripple.
    static func garden(_ garden: Garden, _ library: RippleLibrary, _ date: Date, calendar: Calendar = .current) -> Thought {
        guard let entry = garden.daily(date, calendar: calendar) else { return today(library, date, calendar: calendar) }
        if entry.kind == .ripple, let ripple = library.ripple(entry.rippleID) {
            return Thought(text: ripple.memo, caption: ripple.title, ripple: ripple, source: .garden, link: .ripple(ripple.id), isPersonal: false)
        }
        let background = library.ripple(entry.rippleID) ?? library.today(date, calendar: calendar)
        return Thought(text: entry.text, caption: "You noticed", ripple: background, source: .garden, link: .garden, isPersonal: true)
    }
}

/// awake://today, awake://ripple/r9 and awake://garden
enum DeepLink: Hashable {
    case today, garden
    case ripple(String)

    var url: URL {
        switch self {
        case .today: return URL(string: "awake://today")!
        case .garden: return URL(string: "awake://garden")!
        case .ripple(let id): return URL(string: "awake://ripple/\(id)")!
        }
    }

    init?(_ url: URL) {
        guard url.scheme == "awake" else { return nil }
        switch url.host {
        case "today": self = .today
        case "garden": self = .garden
        case "ripple": self = .ripple(url.lastPathComponent)
        default: return nil
        }
    }
}

enum Gift {
    static let site = URL(string: "https://awake.beinghere.workers.dev/")!

    /// The link the website already understands: it opens the Ripple with the note.
    static func url(_ rippleID: String, note: String, from: String) -> URL {
        var parts = URLComponents(url: site, resolvingAgainstBaseURL: false)!
        var items = [URLQueryItem(name: "g", value: rippleID)]
        let note = note.trimmingCharacters(in: .whitespacesAndNewlines)
        let from = from.trimmingCharacters(in: .whitespacesAndNewlines)
        if !note.isEmpty { items.append(URLQueryItem(name: "n", value: note)) }
        if !from.isEmpty { items.append(URLQueryItem(name: "f", value: from)) }
        parts.queryItems = items
        // URLComponents leaves "+" alone, and the website would read it as a space.
        parts.percentEncodedQuery = parts.percentEncodedQuery?.replacingOccurrences(of: "+", with: "%2B")
        return parts.url!
    }
}
