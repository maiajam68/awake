import SwiftUI

struct TodayView: View {
    @Environment(AppModel.self) private var model
    @Environment(\.palette) private var palette

    var body: some View {
        let isToday = model.ripple == model.today
        Stage {
            VStack(spacing: 0) {
                Eyebrow(text: isToday ? "Today’s Ripple · " + Date.now.formatted(.dateTime.weekday(.abbreviated).day().month(.abbreviated)) : "From the collection")
                    .rise(0)
                Text(model.ripple.title)
                    .font(.lora(36, relativeTo: .largeTitle))
                    .foregroundStyle(palette.ink).halo()
                    .padding(.top, 12).padding(.bottom, 8)
                    .accessibilityAddTraits(.isHeader)
                    .rise(1)
                Text(model.ripple.theme + " · " + model.ripple.about)
                    .font(.sans(16)).foregroundStyle(palette.soft).halo()
                    .padding(.bottom, 24)
                    .rise(2)
                FlowButtons {
                    Button { model.listen() } label: { Label("Listen", systemImage: "play.fill") }.buttonStyle(PrimaryButton())
                    Button { model.read() } label: { Label("Read quietly", systemImage: "book") }.buttonStyle(SoftButton())
                }
                .rise(3)
                if !isToday { TextLink(title: "Back to today’s Ripple") { model.showToday() }.padding(.top, 8) }
            }
            .id(model.ripple.id)
            .transition(.opacity)
            if let entry = model.garden.daily() { fromGarden(entry).padding(.top, 26).rise(4) }
        }
    }

    private func fromGarden(_ entry: GardenEntry) -> some View {
        Button { model.go(.garden) } label: {
            HStack(spacing: 14) {
                Image(systemName: "sunrise").font(.system(size: 18))
                    .frame(width: 40, height: 40).background(palette.surface, in: .rect(cornerRadius: 12))
                VStack(alignment: .leading, spacing: 2) {
                    Text("From your garden").font(.sans(13, .medium, relativeTo: .caption)).foregroundStyle(palette.soft)
                    Text(model.text(of: entry)).font(.lora(17, relativeTo: .body)).lineLimit(3)
                }
                Spacer(minLength: 0)
            }
            .multilineTextAlignment(.leading)
            .foregroundStyle(palette.ink)
            .padding(14)
            .background(palette.chip, in: .rect(cornerRadius: 20))
        }
        .buttonStyle(.plain)
    }
}

/// Side by side when there is room, stacked when the text is large.
struct FlowButtons<Content: View>: View {
    @ViewBuilder let content: Content

    var body: some View {
        ViewThatFits(in: .horizontal) {
            HStack(spacing: 12) { content }.fixedSize()
            VStack(spacing: 12) { content }
        }
    }
}

struct ListeningView: View {
    @Environment(AppModel.self) private var model
    @Environment(NarrationPlayer.self) private var player
    @Environment(\.palette) private var palette
    @Environment(\.accessibilityReduceMotion) private var still

    var body: some View {
        VStack(spacing: 0) {
            Stage(maxWidth: 680) {
                TimelineView(.periodic(from: .now, by: 0.1)) { _ in
                    let line = model.ripple.line(at: player.time)
                    ZStack {
                        if let line {
                            caption(line)
                                .id(line)
                                .transition(.asymmetric(insertion: .opacity.combined(with: .offset(y: still ? 0 : 10)),
                                                        removal: .opacity.combined(with: .offset(y: still ? 0 : -8))))
                        }
                    }
                    .frame(maxWidth: .infinity, minHeight: 220)
                    .animation(.easeOut(duration: 1), value: line)
                }
            }
            controls
        }
    }

    private func caption(_ line: Int) -> some View {
        let isLast = line == model.ripple.lines.count - 1
        return VStack(spacing: 2) {
            ForEach(Array(model.ripple.phrases(line).enumerated()), id: \.offset) { Text($1) }
        }
        .font(.voice(26, strong: isLast))
        .lineSpacing(3)
        .foregroundStyle(isLast ? palette.accent : palette.ink)
        .halo()
        .accessibilityElement(children: .combine)
    }

    private var controls: some View {
        VStack(spacing: 6) {
            ScrubBar()
            HStack(spacing: 8) {
                RoundButton(symbol: "arrow.counterclockwise", label: "Start again") { model.listen() }
                RoundButton(symbol: player.isPlaying ? "pause.fill" : "play.fill", label: player.isPlaying ? "Pause" : "Play", size: 56, filled: true) { player.toggle() }
                RoundButton(symbol: "book", label: "Switch to reading") { model.read() }
                Spacer()
                Button { model.go(.settled) } label: { Label("Let it settle", systemImage: "arrow.right").labelStyle(TrailingIcon()) }
                    .buttonStyle(SoftButton(height: 44))
            }
        }
        .dynamicTypeSize(...DynamicTypeSize.xxLarge)
        .frame(maxWidth: 760)
        .padding(.horizontal, 20)
        .padding(.bottom, 12)
    }
}

struct TrailingIcon: LabelStyle {
    func makeBody(configuration: Configuration) -> some View {
        HStack(spacing: 6) { configuration.title; configuration.icon }
    }
}

/// The narration's position. Grab it anywhere; the words follow.
private struct ScrubBar: View {
    @Environment(NarrationPlayer.self) private var player
    @Environment(\.palette) private var palette

    var body: some View {
        TimelineView(.periodic(from: .now, by: 0.1)) { _ in
            let total = max(player.duration, 1), time = player.time
            HStack(spacing: 12) {
                Text(clock(time))
                GeometryReader { geo in
                    let x = geo.size.width * min(1, time / total)
                    ZStack(alignment: .leading) {
                        Capsule().fill(palette.line).frame(height: 3)
                        Capsule().fill(palette.accent).frame(width: x, height: 3)
                        Circle().fill(palette.accent).frame(width: 16, height: 16)
                            .scaleEffect(player.scrubbing == nil ? 1 : 1.35)
                            .offset(x: min(max(0, x - 8), geo.size.width - 16))
                    }
                    .frame(maxHeight: .infinity)
                    .contentShape(Rectangle())
                    .gesture(DragGesture(minimumDistance: 0)
                        .onChanged { player.scrubbing = min(1, max(0, $0.location.x / geo.size.width)) * total }
                        .onEnded { _ in
                            if let time = player.scrubbing { player.seek(to: time) }
                            player.scrubbing = nil
                        })
                }
                .frame(height: 44)
                Text(clock(total))
            }
            .font(.sans(13, relativeTo: .caption)).monospacedDigit()
            .foregroundStyle(palette.soft)
            .accessibilityElement(children: .ignore)
            .accessibilityLabel("Position")
            .accessibilityValue("\(clock(time)) of \(clock(total))")
            .accessibilityAdjustableAction { direction in
                player.seek(to: player.time + (direction == .increment ? 5 : -5))
            }
        }
    }

    private func clock(_ seconds: Double) -> String {
        Duration.seconds(Int(seconds)).formatted(.time(pattern: .minuteSecond))
    }
}

struct ReadingView: View {
    @Environment(AppModel.self) private var model
    @Environment(\.palette) private var palette

    var body: some View {
        Stage(maxWidth: 640) {
            Eyebrow(text: "Read at your own pace").padding(.bottom, 20).rise(0)
            ForEach(model.ripple.lines.indices, id: \.self) { i in
                let isLast = i == model.ripple.lines.count - 1
                Text(model.ripple.phrases(i).joined(separator: " "))
                    .font(.voice(22, strong: isLast))
                    .lineSpacing(4)
                    .foregroundStyle(isLast ? palette.accent : palette.ink)
                    .fixedSize(horizontal: false, vertical: true)
                    .padding(.bottom, 18)
                    .rise(1 + i * 3)
            }
            FlowButtons {
                Button("Let it settle") { model.go(.settled) }.buttonStyle(PrimaryButton())
                Button("Listen instead") { model.listen() }.buttonStyle(SoftButton())
            }
            .padding(.top, 8)
            .rise(6)
        }
    }
}

struct SettledView: View {
    @Environment(AppModel.self) private var model
    @Environment(\.palette) private var palette

    var body: some View {
        let ripple = model.ripple, entry = model.garden.kept(ripple.id), note = entry?.text ?? ""
        Stage(maxWidth: 620) {
            Text("A thought to carry").font(.sans(14, .semibold, relativeTo: .footnote)).foregroundStyle(palette.accent).halo().rise(0)
            Text(ripple.memo)
                .font(.lora(30, relativeTo: .title))
                .foregroundStyle(palette.ink).halo()
                .padding(.top, 12).padding(.bottom, 6)
                .accessibilityAddTraits(.isHeader)
                .rise(1)
            BrushStroke().padding(.bottom, 22)
            HStack(alignment: .top, spacing: 8) {
                action(entry == nil ? "Keep" : "Kept", entry == nil ? "bookmark" : "bookmark.fill", on: entry != nil) { model.toggleKeep() }
                action(note.isEmpty ? "Note" : "Edit note", "pencil") { model.draft = entry.map { .edit($0) } ?? .noteOn(ripple) }
                action("Replay", "arrow.counterclockwise") { model.listen() }
                action("Pass it on", "paperplane") { model.showsGift = true }
            }
            .frame(maxWidth: 480)
            .rise(2)
            Button { model.draft = .noticedAfter(ripple) } label: {
                Label("Where did you notice this today?", systemImage: "arrow.right").labelStyle(TrailingIcon())
                    .font(.sans(15, .medium)).foregroundStyle(palette.accent).halo().frame(minHeight: 44)
            }
            .buttonStyle(.plain)
            .padding(.top, 10)
            .rise(3)
            if let entry, !note.isEmpty {
                Button { model.draft = .edit(entry) } label: {
                    VStack(alignment: .leading, spacing: 4) {
                        Text("Your note").font(.sans(13, .medium, relativeTo: .caption)).foregroundStyle(palette.soft)
                        Text(note).font(.sans(15.5)).foregroundStyle(palette.ink)
                    }
                    .multilineTextAlignment(.leading)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(16)
                    .background(palette.chip, in: .rect(cornerRadius: 16))
                }
                .buttonStyle(.plain)
                .padding(.top, 8)
            }
            upNext.padding(.top, 16).rise(4)
        }
    }

    private func action(_ title: String, _ symbol: String, on: Bool = false, perform: @escaping () -> Void) -> some View {
        Button(action: perform) {
            VStack(spacing: 7) {
                Image(systemName: symbol).font(.system(size: 19)).frame(height: 24)
                Text(title).font(.sans(13, .medium, relativeTo: .caption)).lineLimit(2).minimumScaleFactor(0.8)
            }
            .foregroundStyle(on ? palette.base : palette.ink)
            .frame(maxWidth: .infinity, minHeight: 74)
            .background(on ? palette.ink : palette.chip, in: .rect(cornerRadius: 18))
        }
        .buttonStyle(.plain)
        .accessibilityAddTraits(on ? .isSelected : [])
    }

    private var upNext: some View {
        let next = model.next, isToday = model.ripple == model.today
        return VStack(spacing: 4) {
            Button { model.show(next) } label: {
                HStack(spacing: 12) {
                    Thumbnail(path: next.art(in: model.season).thumb).frame(width: 64, height: 43).clipShape(.rect(cornerRadius: 10))
                    VStack(alignment: .leading, spacing: 1) {
                        Text(isToday ? "Explore another" : "Up next").font(.sans(12.5, relativeTo: .caption)).foregroundStyle(palette.soft)
                        Text(next.title).font(.lora(17, relativeTo: .body)).foregroundStyle(palette.ink)
                    }
                }
                .multilineTextAlignment(.leading)
                .padding(8).padding(.trailing, 10)
                .background(palette.chip, in: .rect(cornerRadius: 18))
            }
            .buttonStyle(.plain)
            if !isToday { TextLink(title: "Back to today’s Ripple") { model.showToday() } }
        }
    }
}

struct Thumbnail: View {
    let path: String

    var body: some View {
        Color.clear.overlay {
            if let image = Picture.bundled(path, maxPixels: 480) { Image(uiImage: image).resizable().scaledToFill() }
        }
        .clipped()
        .accessibilityHidden(true)
    }
}

struct LibraryView: View {
    @Environment(AppModel.self) private var model
    @Environment(\.palette) private var palette

    var body: some View {
        let today = model.today
        ScrollViewReader { scroll in
            ScrollView {
                LazyVGrid(columns: [GridItem(.adaptive(minimum: 158), spacing: 14, alignment: .top)], alignment: .leading, spacing: 14) {
                    Section {
                        EmptyView()
                    } header: {
                        VStack(alignment: .leading, spacing: 6) {
                            Text("Ripples").font(.lora(36, relativeTo: .largeTitle)).accessibilityAddTraits(.isHeader)
                            Text("Short reflections on presence, seeing and letting life unfold. A new one is chosen for you each day, and you can open any of them anytime.")
                                .font(.sans(16)).foregroundStyle(palette.soft)
                        }
                    }
                    ForEach(model.library.sections) { section in
                        Section {
                            ForEach(model.library.ripples.filter { $0.section == section.id }) { card($0, isToday: $0 == today).id($0.id) }
                        } header: {
                            Text(section.title).font(.lora(20, relativeTo: .title3)).padding(.top, 18).accessibilityAddTraits(.isHeader)
                        }
                    }
                }
                .foregroundStyle(palette.ink)
                .padding(.horizontal, 20).padding(.bottom, 32).padding(.top, 8)
                .frame(maxWidth: 1100)
                .frame(maxWidth: .infinity)
            }
            .onAppear { if model.ripple.number > 4 { scroll.scrollTo(model.ripple.id, anchor: .center) } }
        }
        .background(palette.base.ignoresSafeArea())
    }

    private func card(_ ripple: Ripple, isToday: Bool) -> some View {
        Button { model.show(ripple) } label: {
            VStack(alignment: .leading, spacing: 4) {
                Thumbnail(path: ripple.art(in: model.season).thumb).aspectRatio(1.5, contentMode: .fit)
                VStack(alignment: .leading, spacing: 4) {
                    Text(ripple.title).font(.lora(17, relativeTo: .headline))
                    Text(ripple.theme).font(.sans(13, relativeTo: .caption)).foregroundStyle(palette.soft)
                    HStack(spacing: 6) {
                        if isToday { tag("Today", filled: true) }
                        if model.garden.kept(ripple.id) != nil { tag("Kept", filled: false) }
                    }
                }
                .padding(.horizontal, 12).padding(.top, 6).padding(.bottom, 14)
            }
            .multilineTextAlignment(.leading)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(palette.surface.opacity(0.6))
            .clipShape(.rect(cornerRadius: 18))
            .overlay { if ripple == model.ripple { RoundedRectangle(cornerRadius: 18).stroke(palette.accent, lineWidth: 2) } }
        }
        .buttonStyle(.plain)
        .accessibilityElement(children: .combine)
    }

    private func tag(_ text: String, filled: Bool) -> some View {
        Text(text).font(.sans(12, .semibold, relativeTo: .caption2))
            .foregroundStyle(filled ? palette.base : palette.soft)
            .padding(.horizontal, 9).padding(.vertical, 3)
            .background(filled ? palette.ink : palette.base, in: .capsule)
    }
}
