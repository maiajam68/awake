import PhotosUI
import SwiftUI

extension AppModel {
    func text(of entry: GardenEntry) -> String {
        if entry.kind == .ripple, let ripple = library.ripple(entry.rippleID) { return ripple.memo }
        return entry.text.isEmpty ? "A moment, in a photo" : entry.text
    }
}

struct GardenView: View {
    @Environment(AppModel.self) private var model
    @Environment(\.palette) private var palette

    var body: some View {
        let garden = model.garden
        List {
            Group {
                VStack(spacing: 10) {
                    Eyebrow(text: "Your garden")
                    Text("What you noticed, and what you kept.")
                        .font(.lora(27, relativeTo: .title)).multilineTextAlignment(.center)
                        .accessibilityAddTraits(.isHeader)
                }
                .frame(maxWidth: .infinity)
                .padding(.top, 20).padding(.bottom, 8)
                MomentField()
                if garden.entries.isEmpty {
                    VStack(spacing: 8) {
                        Text("Nothing here yet.").font(.lora(20))
                        Text("When something catches your attention, a sound, a light, a small kindness, write it above. Thoughts you keep from a Ripple gather here too.")
                            .font(.sans(15)).foregroundStyle(palette.soft)
                    }
                    .multilineTextAlignment(.center)
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 28)
                }
                lookingBack(garden)
            }
            .plainRow()
            ForEach(months(garden.newestFirst), id: \.title) { month in
                Text(month.title).textCase(.uppercase)
                    .font(.sans(12, .semibold, relativeTo: .caption)).tracking(1.4).foregroundStyle(palette.soft)
                    .padding(.top, 14)
                    .accessibilityAddTraits(.isHeader)
                    .plainRow()
                ForEach(month.entries) { entry in
                    Button { model.draft = .edit(entry) } label: { row(entry) }
                        .buttonStyle(.plain)
                        .plainRow()
                        .swipeActions { Button("Remove") { model.remove(entry) }.tint(palette.accent) }
                }
            }
        }
        .listStyle(.plain)
        .scrollContentBackground(.hidden)
        .scrollDismissesKeyboard(.interactively)
        .contentMargins(.bottom, 60, for: .scrollContent)
        .foregroundStyle(palette.ink)
        .frame(maxWidth: 660)
        .frame(maxWidth: .infinity)
        .background(alignment: .top) { background }
    }

    private var background: some View {
        ZStack(alignment: .top) {
            palette.base
            Thumbnail(path: "rip/r12.jpg")
                .frame(height: 340).opacity(0.42).saturation(0.8)
                .mask(LinearGradient(colors: [.black, .black, .clear], startPoint: .top, endPoint: .bottom))
        }
        .ignoresSafeArea()
    }

    @ViewBuilder private func lookingBack(_ garden: Garden) -> some View {
        let onThisDay = garden.onThisDay()
        if let entry = onThisDay?.entry ?? garden.resurfaced() {
            Button { model.draft = .edit(entry) } label: {
                card(onThisDay?.label ?? Ago.words(entry.at) + ", you " + (entry.kind == .ripple ? "kept this" : "noticed")) {
                    Text(model.text(of: entry)).font(.lora(20))
                }
            }
            .buttonStyle(.plain)
        }
        let week = garden.week()
        if !week.isEmpty {
            card("Your week") {
                ForEach(week) { entry in
                    HStack(alignment: .firstTextBaseline, spacing: 12) {
                        Text(entry.at.formatted(.dateTime.weekday(.abbreviated))).font(.sans(13)).foregroundStyle(palette.soft).frame(width: 36, alignment: .leading)
                        Text(model.text(of: entry)).font(.lora(17, relativeTo: .body))
                    }
                    .padding(.vertical, 2)
                }
            }
        }
    }

    private func card(_ title: String, @ViewBuilder content: () -> some View) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(title).textCase(.uppercase).font(.sans(12, .semibold, relativeTo: .caption)).tracking(1.1).foregroundStyle(palette.accent)
            content()
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(20)
        .background(palette.base.opacity(0.9), in: .rect(cornerRadius: 22))
        .overlay { RoundedRectangle(cornerRadius: 22).stroke(palette.line, lineWidth: 0.5) }
        .padding(.vertical, 4)
    }

    private func row(_ entry: GardenEntry) -> some View {
        let ripple = model.library.ripple(entry.rippleID), isThought = entry.kind == .ripple
        return HStack(alignment: .top, spacing: 14) {
            if entry.hasPhoto { GardenPhoto(id: entry.id, maxPixels: 220).frame(width: 64, height: 64).clipShape(.rect(cornerRadius: 12)) }
            VStack(alignment: .leading, spacing: 5) {
                Text(caption(entry, ripple)).font(.sans(13, relativeTo: .caption)).foregroundStyle(palette.soft)
                HStack(spacing: 12) {
                    if isThought { Rectangle().fill(palette.accent).frame(width: 2) }
                    Text(model.text(of: entry)).font(.lora(19, relativeTo: .body)).lineSpacing(3).lineLimit(4)
                }
                .fixedSize(horizontal: false, vertical: true)
                if isThought, !entry.text.isEmpty { Text(entry.text).font(.sans(15.5)).foregroundStyle(palette.soft) }
            }
            Spacer(minLength: 0)
        }
        .multilineTextAlignment(.leading)
        .padding(.vertical, 12)
        .contentShape(Rectangle())
        .overlay(alignment: .bottom) { palette.line.frame(height: 0.5) }
    }

    private func caption(_ entry: GardenEntry, _ ripple: Ripple?) -> String {
        let when = entry.at.formatted(.dateTime.weekday(.wide).month(.abbreviated).day()) + " · " + Ago.partOfDay(entry.at)
        guard let ripple else { return when }
        return entry.kind == .ripple ? "\(ripple.title) · \(when)" : "\(when) · after \(ripple.title)"
    }

    private func months(_ entries: [GardenEntry]) -> [(title: String, entries: [GardenEntry])] {
        var months: [(title: String, entries: [GardenEntry])] = []
        for entry in entries {
            let title = entry.at.formatted(.dateTime.month(.wide).year())
            if months.last?.title == title { months[months.count - 1].entries.append(entry) } else { months.append((title, [entry])) }
        }
        return months
    }
}

private extension View {
    func plainRow() -> some View {
        listRowBackground(Color.clear)
            .listRowSeparator(.hidden)
            .listRowInsets(EdgeInsets(top: 5, leading: 22, bottom: 5, trailing: 22))
    }
}

struct GardenPhoto: View {
    let id: String
    let maxPixels: Int

    var body: some View {
        Color.clear.overlay {
            if let image = Picture.load(GardenFile.photo(id), maxPixels: maxPixels) { Image(uiImage: image).resizable().scaledToFill() }
        }
        .clipped()
        .accessibilityLabel("Your photo")
    }
}

/// "What did you notice?" Type a line, press the arrow, done.
private struct MomentField: View {
    @Environment(AppModel.self) private var model
    @Environment(\.palette) private var palette
    @State private var text = ""
    @State private var photo: Data?
    @FocusState private var focused: Bool

    private var isEmpty: Bool { text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty && photo == nil }

    var body: some View {
        HStack(alignment: .bottom, spacing: 8) {
            TextField(Prompts.today(), text: $text, axis: .vertical)
                .font(.lora(18, relativeTo: .body))
                .lineLimit(1...6)
                .focused($focused)
                .padding(.vertical, 9)
            if let photo, let image = Picture.downsample(photo, maxPixels: 160) {
                Button { self.photo = nil } label: {
                    Image(uiImage: image).resizable().scaledToFill().frame(width: 40, height: 40).clipShape(.rect(cornerRadius: 10))
                }
                .buttonStyle(.plain)
                .accessibilityLabel("Remove photo")
            }
            PhotoButton(data: $photo) {
                Image(systemName: "camera").font(.system(size: 17)).foregroundStyle(palette.ink)
                    .frame(width: 44, height: 44).background(palette.surface.opacity(0.6), in: .circle)
            }
            RoundButton(symbol: "arrow.right", label: "Save", filled: true) { save() }
                .disabled(isEmpty).opacity(isEmpty ? 0.35 : 1)
        }
        .padding(.leading, 16).padding([.trailing, .vertical], 7)
        .background(palette.base, in: .rect(cornerRadius: 26))
        .shadow(color: palette.ink.opacity(0.14), radius: 12, y: 6)
    }

    private func save() {
        let entry = GardenEntry(kind: .moment, text: String(text.prefix(600)))
        guard model.store(entry, photo: photo.map { .new($0) } ?? .unchanged, message: "Added to your garden") else { return }
        text = ""
        photo = nil
        focused = false
    }
}

/// Picks one photo and hands back a small JPEG.
struct PhotoButton<Label: View>: View {
    @Environment(AppModel.self) private var model
    @Binding var data: Data?
    @ViewBuilder let label: Label
    @State private var item: PhotosPickerItem?

    var body: some View {
        PhotosPicker(selection: $item, matching: .images) { label }
            .buttonStyle(.plain)
            .accessibilityLabel("Add a photo")
            .onChange(of: item) { _, picked in
                guard let picked else { return }
                item = nil
                Task {
                    if let raw = try? await picked.loadTransferable(type: Data.self),
                       let jpeg = Picture.downsample(raw, maxPixels: 1400)?.jpegData(compressionQuality: 0.82) {
                        data = jpeg
                    } else {
                        model.say("Couldn’t use that photo")
                    }
                }
            }
    }
}
