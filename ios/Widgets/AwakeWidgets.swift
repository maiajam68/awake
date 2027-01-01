import AppIntents
import SwiftUI
import WidgetKit

@main
struct AwakeWidgets: WidgetBundle {
    var body: some Widget { ThoughtWidget() }
}

struct ThoughtWidget: Widget {
    var body: some WidgetConfiguration {
        AppIntentConfiguration(kind: "thought", intent: ThoughtIntent.self, provider: ThoughtProvider()) { entry in
            ThoughtView(entry: entry)
        }
        .configurationDisplayName("A thought to carry")
        .description("Today’s Ripple, something from your garden, or one thought you choose.")
        .supportedFamilies([.systemSmall, .systemMedium, .systemLarge, .accessoryRectangular, .accessoryInline, .accessoryCircular])
        .contentMarginsDisabled()
    }
}

// MARK: - What to show

enum ThoughtChoice: String, AppEnum {
    case today, garden, chosen

    static let typeDisplayRepresentation: TypeDisplayRepresentation = "Thought"
    static let caseDisplayRepresentations: [ThoughtChoice: DisplayRepresentation] = [
        .today: "Today’s Ripple",
        .garden: "From my garden",
        .chosen: "One I choose",
    ]
}

struct RippleEntity: AppEntity {
    static let typeDisplayRepresentation: TypeDisplayRepresentation = "Ripple"
    static let defaultQuery = RippleQuery()

    let id: String
    let title: String
    let memo: String

    var displayRepresentation: DisplayRepresentation { DisplayRepresentation(title: "\(memo)", subtitle: "\(title)") }

    init(_ ripple: Ripple) { (id, title, memo) = (ripple.id, ripple.title, ripple.memo) }
}

struct RippleQuery: EntityStringQuery {
    func entities(for ids: [String]) async throws -> [RippleEntity] {
        ids.compactMap { Resources.library.ripple($0).map(RippleEntity.init) }
    }

    func entities(matching text: String) async throws -> [RippleEntity] {
        Resources.library.ripples
            .filter { $0.title.localizedCaseInsensitiveContains(text) || $0.memo.localizedCaseInsensitiveContains(text) }
            .map(RippleEntity.init)
    }

    func suggestedEntities() async throws -> [RippleEntity] { Resources.library.ripples.map(RippleEntity.init) }
}

struct ThoughtIntent: WidgetConfigurationIntent {
    static let title: LocalizedStringResource = "A thought to carry"
    static let description = IntentDescription("Choose what this widget shows.")

    @Parameter(title: "Show", default: .today) var choice: ThoughtChoice
    @Parameter(title: "Thought") var ripple: RippleEntity?

    static var parameterSummary: some ParameterSummary {
        When(\.$choice, .equalTo, .chosen) {
            Summary("Show \(\.$choice)") { \.$ripple }
        } otherwise: {
            Summary("Show \(\.$choice)")
        }
    }
}

struct ThoughtEntry: TimelineEntry {
    let date: Date
    let thought: Thought
    let season: Season
}

struct ThoughtProvider: AppIntentTimelineProvider {
    func placeholder(in context: Context) -> ThoughtEntry { entry(.today, nil, Garden(), .now) }

    func snapshot(for intent: ThoughtIntent, in context: Context) async -> ThoughtEntry {
        entry(intent.choice, intent.ripple, (try? GardenFile.read()) ?? Garden(), .now)
    }

    /// A week ahead, changing at each midnight. The app asks for a fresh one whenever the garden changes.
    func timeline(for intent: ThoughtIntent, in context: Context) async -> Timeline<ThoughtEntry> {
        let garden = (try? GardenFile.read()) ?? Garden()
        let calendar = Calendar.current, now = Date.now, midnight = calendar.startOfDay(for: now)
        let days = [now] + (1...6).compactMap { calendar.date(byAdding: .day, value: $0, to: midnight) }
        return Timeline(entries: days.map { entry(intent.choice, intent.ripple, garden, $0) }, policy: .atEnd)
    }

    private func entry(_ choice: ThoughtChoice, _ chosen: RippleEntity?, _ garden: Garden, _ date: Date) -> ThoughtEntry {
        let library = Resources.library
        let thought: Thought
        switch choice {
        case .today: thought = .today(library, date)
        case .garden: thought = .garden(garden, library, date)
        case .chosen: thought = library.ripple(chosen?.id).map(Thought.chosen) ?? .today(library, date)
        }
        return ThoughtEntry(date: date, thought: thought, season: SharedSettings.season(date))
    }
}

// MARK: - How it looks

struct ThoughtView: View {
    @Environment(\.widgetFamily) private var family
    let entry: ThoughtEntry

    var body: some View {
        Group {
            switch family {
            case .accessoryInline: Text(entry.thought.text).privacySensitive(entry.thought.isPersonal)
            case .accessoryCircular: circular
            case .accessoryRectangular: rectangular
            default: HomeThought(entry: entry)
            }
        }
        .widgetURL(entry.thought.link.url)
    }

    private var circular: some View {
        Image("Enso").resizable().scaledToFit().padding(10)
            .widgetAccentable()
            .accessibilityLabel("AWAKE. \(entry.thought.isPersonal ? "From your garden" : entry.thought.text)")
            .containerBackground(for: .widget) { AccessoryWidgetBackground() }
    }

    private var rectangular: some View {
        Text(entry.thought.text)
            .font(.voice(15, relativeTo: .body))
            .lineLimit(3).minimumScaleFactor(0.8)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
            .privacySensitive(entry.thought.isPersonal)
            .widgetAccentable()
            .containerBackground(.clear, for: .widget)
    }
}

/// A painting with the thought resting in the paper beneath it, or beside it on the wide widget.
private struct HomeThought: View {
    @Environment(\.widgetFamily) private var family
    @Environment(\.showsWidgetContainerBackground) private var hasPaper
    @Environment(\.widgetRenderingMode) private var mode
    let entry: ThoughtEntry

    private var thought: Thought { entry.thought }
    private var palette: Palette { Palette(entry.season) }
    /// In StandBy and in tinted or clear Home Screens the paper is gone, and the system picks a readable colour.
    private var onPaper: Bool { hasPaper && mode == .fullColor }

    private var label: String {
        switch thought.source {
        case .today: return "Today’s Ripple"
        case .garden: return "From your garden"
        case .chosen: return thought.caption
        }
    }

    var body: some View {
        Group {
            switch family {
            case .systemMedium:
                words(size: 20, lines: 4)
                    .padding(.vertical, 14).padding(.trailing, 18)
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                    .containerRelativeFrame(.horizontal, alignment: .trailing) { width, _ in onPaper ? width * 0.56 : width - 18 }
                    .frame(maxWidth: .infinity, alignment: .trailing)
            case .systemLarge:
                words(size: 27, lines: 4).padding(.horizontal, 24).padding(.bottom, 22)
                    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: onPaper ? .bottom : .center)
            default:
                words(size: 16.5, lines: 4).padding(.horizontal, 12).padding(.bottom, 13)
                    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: onPaper ? .bottom : .center)
            }
        }
        .containerBackground(for: .widget) { background }
        .accessibilityElement(children: .combine)
    }

    private func words(size: CGFloat, lines: Int) -> some View {
        VStack(spacing: family == .systemSmall ? 0 : 7) {
            if family != .systemSmall {
                Text(label)
                    .font(.sans(family == .systemLarge ? 13.5 : 12, .semibold, relativeTo: .caption))
                    .foregroundStyle(onPaper ? AnyShapeStyle(palette.accent) : AnyShapeStyle(.secondary))
                    .lineLimit(1)
            }
            Text(thought.text)
                .font(.lora(size, relativeTo: .body))
                .foregroundStyle(onPaper ? AnyShapeStyle(palette.ink) : AnyShapeStyle(.primary))
                .lineLimit(lines).minimumScaleFactor(0.7)
                .privacySensitive(thought.isPersonal)
                .widgetAccentable()
            if family == .systemLarge, thought.source == .today {
                Text(thought.caption).font(.sans(13.5, relativeTo: .caption))
                    .foregroundStyle(onPaper ? AnyShapeStyle(palette.soft) : AnyShapeStyle(.secondary))
            }
        }
        .multilineTextAlignment(.center)
        .dynamicTypeSize(...DynamicTypeSize.xxLarge)
    }

    private var background: some View {
        GeometryReader { geo in
            let painting = FocusedPainting(art: thought.ripple.art(in: entry.season), maxPixels: family == .systemLarge ? 1100 : 800, vertical: 0.4)
            ZStack(alignment: .topLeading) {
                palette.base
                if family == .systemMedium {
                    painting.frame(width: geo.size.width * 0.52)
                        .overlay { LinearGradient(stops: [.init(color: palette.base.opacity(0), location: 0.45), .init(color: palette.base, location: 1)], startPoint: .leading, endPoint: .trailing) }
                        .clipped()
                } else {
                    painting.frame(height: geo.size.height * 0.66)
                        .overlay { LinearGradient(stops: [.init(color: palette.base.opacity(0), location: 0.4), .init(color: palette.base, location: 1)], startPoint: .top, endPoint: .bottom) }
                        .clipped()
                }
            }
        }
    }
}

#Preview("Small", as: .systemSmall) { ThoughtWidget() } timeline: {
    ThoughtEntry(date: .now, thought: .today(Resources.library, .now), season: .winter)
}

#Preview("Medium", as: .systemMedium) { ThoughtWidget() } timeline: {
    ThoughtEntry(date: .now, thought: .today(Resources.library, .now), season: .winter)
}
