import XCTest
@testable import AwakeCore

final class CoreTests: XCTestCase {
    private var calendar: Calendar = {
        var c = Calendar(identifier: .gregorian)
        c.timeZone = TimeZone(identifier: "America/Los_Angeles")!
        return c
    }()

    private let library: RippleLibrary = {
        let file = URL(fileURLWithPath: #filePath).deletingLastPathComponent().appendingPathComponent("../Shared/Content/ripples.json")
        return try! JSONDecoder().decode(RippleLibrary.self, from: Data(contentsOf: file))
    }()

    private func date(_ y: Int, _ m: Int, _ d: Int, _ h: Int = 12, _ min: Int = 0) -> Date {
        calendar.date(from: DateComponents(year: y, month: m, day: d, hour: h, minute: min))!
    }

    func testAllFiftyRipplesAreComplete() {
        XCTAssertEqual(library.ripples.count, 50)
        for r in library.ripples {
            XCTAssertEqual(r.lines.count, r.timings.count, r.id)
            XCTAssertTrue(library.sections.contains { $0.id == r.section }, r.id)
            XCTAssertFalse(r.memo.isEmpty, r.id)
        }
    }

    func testTodayMatchesTheWebsiteRotation() {
        XCTAssertEqual(library.today(date(2026, 12, 12), calendar: calendar).id, "r1")
        XCTAssertEqual(library.today(date(2026, 12, 12, 23, 59), calendar: calendar).id, "r1")
        XCTAssertEqual(library.today(date(2027, 1, 1), calendar: calendar).id, "r21")
        XCTAssertEqual(library.today(date(2027, 1, 31), calendar: calendar).id, "r1")
        XCTAssertEqual(library.today(date(2026, 12, 11), calendar: calendar).id, "r50")
    }

    func testDaylightSavingNeverSkipsOrRepeatsARipple() {
        var previous = library.today(date(2027, 3, 1), calendar: calendar).number
        for offset in 1..<300 {
            let day = calendar.date(byAdding: .day, value: offset, to: date(2027, 3, 1))!
            let number = library.today(day, calendar: calendar).number
            XCTAssertEqual(number, previous % 50 + 1)
            previous = number
        }
    }

    func testCaptionsFollowTheNarration() {
        let r = library.ripple("r1")!
        XCTAssertNil(r.line(at: 0))
        XCTAssertEqual(r.line(at: 1.8), 0)
        XCTAssertEqual(r.line(at: 8), 1)
        XCTAssertEqual(r.line(at: 34), 4)
        XCTAssertNil(r.line(at: 36.9))
    }

    func testGardenThoughtFallsBackToToday() {
        let now = date(2027, 1, 1)
        XCTAssertEqual(Thought.garden(Garden(), library, now, calendar: calendar).source, .today)
    }

    func testGardenThoughtIsStableForTheDayAndSkipsPhotoOnlyMoments() {
        let now = date(2027, 1, 10)
        var garden = Garden()
        garden.entries.append(GardenEntry(at: date(2027, 1, 2), kind: .moment, text: "", hasPhoto: true))
        garden.entries.append(GardenEntry(at: date(2027, 1, 3), kind: .moment, text: "Rain on the roof"))
        let morning = Thought.garden(garden, library, now, calendar: calendar)
        XCTAssertEqual(morning.text, "Rain on the roof")
        XCTAssertTrue(morning.isPersonal)
        XCTAssertEqual(morning.link, .garden)

        garden.entries.append(GardenEntry(at: date(2027, 1, 4), kind: .ripple, rippleID: "r9"))
        let a = Thought.garden(garden, library, date(2027, 1, 10, 0, 1), calendar: calendar)
        let b = Thought.garden(garden, library, date(2027, 1, 10, 23, 59), calendar: calendar)
        XCTAssertEqual(a, b)
    }

    func testFutureWidgetDaysNeverTreatTheSameDayAsOlder() {
        var garden = Garden()
        garden.entries.append(GardenEntry(at: date(2027, 1, 5), kind: .ripple, rippleID: "r3"))
        XCTAssertNil(garden.resurfaced(date(2027, 1, 5), calendar: calendar))
        XCTAssertEqual(garden.resurfaced(date(2027, 1, 6), calendar: calendar)?.rippleID, "r3")
    }

    func testOnThisDayAcrossTheNewYear() {
        var garden = Garden()
        garden.entries.append(GardenEntry(at: date(2026, 12, 4), kind: .moment, text: "First snow"))
        XCTAssertEqual(garden.onThisDay(date(2027, 1, 4), calendar: calendar)?.label, "A month ago today")
        XCTAssertEqual(garden.onThisDay(date(2027, 12, 4), calendar: calendar)?.label, "A year ago today")
        XCTAssertNil(garden.onThisDay(date(2027, 1, 5), calendar: calendar))
    }

    func testWeekOnlyOnSundays() {
        var garden = Garden()
        garden.entries.append(GardenEntry(at: date(2027, 1, 5), kind: .moment, text: "a"))
        garden.entries.append(GardenEntry(at: date(2027, 1, 8), kind: .moment, text: "b"))
        XCTAssertEqual(garden.week(date(2027, 1, 10), calendar: calendar).map(\.text), ["a", "b"])
        XCTAssertTrue(garden.week(date(2027, 1, 9), calendar: calendar).isEmpty)
    }

    func testLinksRoundTrip() {
        for link in [DeepLink.today, .garden, .ripple("r9")] { XCTAssertEqual(DeepLink(link.url), link) }
        XCTAssertNil(DeepLink(URL(string: "https://example.com")!))
    }

    func testGiftLinkKeepsSpecialCharacters() {
        XCTAssertEqual(Gift.url("r9", note: "", from: " ").absoluteString, "https://awake.beinghere.workers.dev/?g=r9")
        let url = Gift.url("r9", note: "tea + rain & you", from: "Al").absoluteString
        XCTAssertEqual(url, "https://awake.beinghere.workers.dev/?g=r9&n=tea%20%2B%20rain%20%26%20you&f=Al")
    }

    func testSeasons() {
        XCTAssertEqual(Season.current(date(2027, 1, 1), calendar: calendar), .winter)
        XCTAssertEqual(Season.current(date(2027, 3, 20), calendar: calendar), .spring)
        XCTAssertEqual(Season.current(date(2027, 12, 20), calendar: calendar), .autumn)
    }
}
