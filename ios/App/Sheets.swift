import SwiftUI

struct SheetFrame<Content: View, Footer: View>: View {
    @Environment(\.dismiss) private var dismiss
    @Environment(\.palette) private var palette
    let title: String
    @ViewBuilder let content: Content
    @ViewBuilder let footer: Footer

    var body: some View {
        VStack(spacing: 0) {
            HStack {
                Text(title).font(.lora(23, relativeTo: .title2)).accessibilityAddTraits(.isHeader)
                Spacer()
                RoundButton(symbol: "xmark", label: "Close") { dismiss() }
            }
            .padding(.horizontal, 22).padding(.top, 18).padding(.bottom, 8)
            ScrollView {
                VStack(alignment: .leading, spacing: 12) { content }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(.horizontal, 22).padding(.bottom, 20)
            }
            .scrollBounceBehavior(.basedOnSize)
            .scrollDismissesKeyboard(.interactively)
            footer.padding(.horizontal, 22).padding(.vertical, 12)
        }
        .foregroundStyle(palette.ink)
        .font(.sans(16))
    }
}

private struct PaperField: ViewModifier {
    @Environment(\.palette) private var palette

    func body(content: Content) -> some View {
        content
            .padding(.horizontal, 14).padding(.vertical, 12)
            .background(.white.opacity(0.55), in: .rect(cornerRadius: 14))
            .overlay { RoundedRectangle(cornerRadius: 14).stroke(palette.line, lineWidth: 1) }
    }
}

// MARK: - A moment or a note

struct MomentSheet: View {
    @Environment(AppModel.self) private var model
    @Environment(\.dismiss) private var dismiss
    @Environment(\.palette) private var palette
    let draft: MomentDraft

    @State private var text: String
    @State private var newPhoto: Data?
    @State private var keepsPhoto: Bool
    @FocusState private var focused: Bool

    private let entry: GardenEntry?
    private let rippleID: String?
    /// A note belongs to a kept thought; everything else is a moment.
    private let isNote: Bool

    init(draft: MomentDraft) {
        self.draft = draft
        switch draft {
        case .edit(let e): (entry, rippleID, isNote) = (e, e.rippleID, e.kind == .ripple)
        case .noteOn(let r): (entry, rippleID, isNote) = (nil, r.id, true)
        case .noticedAfter(let r): (entry, rippleID, isNote) = (nil, r.id, false)
        }
        _text = State(initialValue: entry?.text ?? "")
        _keepsPhoto = State(initialValue: entry?.hasPhoto ?? false)
    }

    private var title: String {
        if isNote { return entry?.text.isEmpty == false ? "Your note" : "A note on this thought" }
        return entry == nil ? "Where did you notice this today?" : "A moment you noticed"
    }

    private var prompt: String {
        if isNote { return "What does this thought bring up for you?" }
        return rippleID == nil ? "What did you notice?" : "A moment today where this was true…"
    }

    private var isBlank: Bool { text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty && newPhoto == nil && !keepsPhoto }

    var body: some View {
        SheetFrame(title: title) {
            let at = entry?.at ?? .now
            Text(at.formatted(.dateTime.weekday(.wide).month(.wide).day()) + " · " + Ago.partOfDay(at))
                .font(.sans(14, relativeTo: .footnote)).foregroundStyle(palette.soft)
            if let ripple = model.library.ripple(rippleID) {
                HStack(spacing: 14) {
                    Rectangle().fill(palette.accent).frame(width: 3)
                    Text(ripple.memo).font(.lora(19, relativeTo: .body)).padding(.vertical, 6)
                }
                .fixedSize(horizontal: false, vertical: true)
            }
            TextField(prompt, text: $text, axis: .vertical).lineLimit(4...12).focused($focused).modifier(PaperField())
            if !isNote { photo }
            if isNote, let ripple = model.library.ripple(rippleID), entry != nil {
                TextLink(title: "Open this Ripple") { dismiss(); model.show(ripple) }
            }
        } footer: {
            HStack {
                if let entry {
                    Button("Remove") { dismiss(); model.remove(entry) }.buttonStyle(SoftButton())
                }
                Spacer()
                Button(entry == nil ? (isNote ? "Keep with note" : "Add to garden") : "Save") { save() }
                    .buttonStyle(PrimaryButton())
                    .disabled(isBlank && !(isNote && entry != nil))
            }
        }
        .presentationDetents([.medium, .large])
        .onAppear { if entry == nil { focused = true } }
    }

    @ViewBuilder private var photo: some View {
        if let newPhoto, let image = Picture.downsample(newPhoto, maxPixels: 1000) {
            picture(Image(uiImage: image))
        } else if keepsPhoto, let entry, let image = Picture.load(GardenFile.photo(entry.id), maxPixels: 1000) {
            picture(Image(uiImage: image))
        } else {
            PhotoButton(data: $newPhoto) {
                Label("Add a photo", systemImage: "camera").font(.sans(15, .medium)).foregroundStyle(palette.ink)
                    .padding(.horizontal, 18).frame(minHeight: 44).background(palette.surface.opacity(0.6), in: .capsule)
            }
        }
    }

    private func picture(_ image: Image) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            image.resizable().scaledToFit().frame(maxHeight: 300).clipShape(.rect(cornerRadius: 14)).accessibilityLabel("Your photo for this moment")
            TextLink(title: "Remove photo") { newPhoto = nil; keepsPhoto = false }
        }
    }

    private func save() {
        var saved = entry ?? GardenEntry(kind: isNote ? .ripple : .moment, rippleID: rippleID)
        saved.text = String(text.prefix(600))
        let change: PhotoChange = newPhoto.map { .new($0) } ?? (saved.hasPhoto && !keepsPhoto ? .removed : .unchanged)
        let message = isNote ? (entry == nil ? "Kept, with your note" : "Note saved") : (entry == nil ? "Added to your garden" : "Saved")
        if model.store(saved, photo: change, message: message) { dismiss() }
    }
}

// MARK: - Settings

struct SettingsSheet: View {
    @Environment(AppModel.self) private var model
    @Environment(NarrationPlayer.self) private var player
    @Environment(\.palette) private var palette

    var body: some View {
        @Bindable var player = player
        @Bindable var model = model
        SheetFrame(title: "Settings") {
            Toggle("Sound", isOn: $player.soundOn)
            level("Voice", $player.voice)
            level("Music", $player.music)
            heading("Notifications")
            ForEach(Reminders.Kind.allCases, id: \.self) { ReminderRow(kind: $0) }
            Text("Two quiet notifications, once a day. Turn on either, both or neither.").hint(palette)
            heading("On your Home Screen")
            Text("Touch and hold your Home Screen, tap Edit, then Add Widget, and look for AWAKE. Touch and hold the widget to choose today’s Ripple, something from your garden, or one thought you want to keep in view. It fits the Lock Screen too.")
                .hint(palette)
            heading("Season colors")
            Picker("Season colors", selection: $model.chosenSeason) {
                Text("Follow the season").tag(Season?.none)
                ForEach(Season.allCases, id: \.self) { Text($0.rawValue.capitalized).tag(Season?.some($0)) }
            }
            .pickerStyle(.menu).labelsHidden().padding(.leading, -12)
            heading("Your garden")
            Text("Your moments, notes and photos stay on this device and are part of its backup. Deleting AWAKE deletes them.").hint(palette)
            Text("The narration is an AI voice. The Ripples are original reflections, not quotations.").hint(palette).padding(.top, 8)
        } footer: { EmptyView() }
        .presentationDetents([.large])
    }

    private func heading(_ text: String) -> some View {
        Text(text).font(.sans(14, .semibold, relativeTo: .footnote)).foregroundStyle(palette.accent).padding(.top, 14).accessibilityAddTraits(.isHeader)
    }

    private func level(_ name: String, _ value: Binding<Double>) -> some View {
        HStack(spacing: 16) {
            Text(name).frame(width: 64, alignment: .leading).accessibilityHidden(true)
            Slider(value: value, in: 0...1) { Text("\(name) volume") }
        }
        .disabled(!player.soundOn)
    }
}

private extension Text {
    func hint(_ palette: Palette) -> some View { font(.sans(14.5, relativeTo: .footnote)).foregroundStyle(palette.soft) }
}

private struct ReminderRow: View {
    @Environment(AppModel.self) private var model
    @Environment(\.palette) private var palette
    let kind: Reminders.Kind
    @State private var isOn: Bool
    @State private var time: Date
    @State private var refused = false

    init(kind: Reminders.Kind) {
        self.kind = kind
        let minutes = Reminders.minutes(kind)
        _isOn = State(initialValue: Reminders.isOn(kind))
        _time = State(initialValue: Calendar.current.date(bySettingHour: minutes / 60, minute: minutes % 60, second: 0, of: .now) ?? .now)
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack {
                Toggle(kind.title, isOn: $isOn)
                if isOn { DatePicker("Time for \(kind.title)", selection: $time, displayedComponents: .hourAndMinute).labelsHidden() }
            }
            if refused, let settings = URL(string: UIApplication.openNotificationSettingsURLString) {
                Link("Notifications are off for AWAKE. Allow them in Settings.", destination: settings).font(.sans(14.5, .medium)).foregroundStyle(palette.accent)
            }
        }
        .onChange(of: isOn) { apply() }
        .onChange(of: time) { apply() }
    }

    private func apply() {
        let p = Calendar.current.dateComponents([.hour, .minute], from: time)
        Task {
            let allowed = await Reminders.set(kind, on: isOn, minutes: (p.hour ?? 0) * 60 + (p.minute ?? 0))
            refused = !allowed
            if !allowed { isOn = false }
            Reminders.refresh(library: model.library, garden: model.garden)
        }
    }
}

// MARK: - Passing a Ripple on

struct GiftSheet: View {
    @Environment(AppModel.self) private var model
    @Environment(\.dismiss) private var dismiss
    @Environment(\.palette) private var palette
    let ripple: Ripple
    @State private var note = ""
    @AppStorage("gift-from") private var from = ""
    @State private var sharing = false

    var body: some View {
        SheetFrame(title: "Who might like this?") {
            GiftCard(ripple: ripple, art: ripple.art(in: model.season), note: note, from: from)
                .frame(maxWidth: 300)
                .clipShape(.rect(cornerRadius: 14))
                .shadow(color: palette.ink.opacity(0.2), radius: 14, y: 8)
                .frame(maxWidth: .infinity)
                .padding(.bottom, 6)
            TextField("A short note (optional)", text: $note).modifier(PaperField())
                .onChange(of: note) { note = String(note.prefix(90)) }
            TextField("From (optional)", text: $from).textContentType(.givenName).modifier(PaperField())
                .onChange(of: from) { from = String(from.prefix(30)) }
            Text("Your friend gets a link with this painting and thought. It opens the Ripple with your note. No sign-up needed.").hint(palette)
        } footer: {
            Button { sharing = true } label: { Label("Send", systemImage: "paperplane").frame(maxWidth: .infinity) }.buttonStyle(PrimaryButton())
        }
        .presentationDetents([.large])
        .sheet(isPresented: $sharing) {
            ShareSheet(url: Gift.url(ripple.id, note: note, from: from)) { sent in
                sharing = false
                guard sent else { return }
                dismiss()
                Task {
                    try? await Task.sleep(for: .seconds(0.6))
                    model.didPassOn()
                }
            }
            .presentationDetents([.medium, .large])
        }
    }
}

private struct GiftCard: View {
    @Environment(\.palette) private var palette
    let ripple: Ripple
    let art: Ripple.Art
    let note: String
    let from: String

    var body: some View {
        VStack(spacing: 8) {
            Color.clear.frame(height: 200).overlay { FocusedPainting(art: art) }.clipped()
                .overlay(alignment: .bottom) {
                    LinearGradient(colors: [palette.base.opacity(0), palette.base], startPoint: .top, endPoint: .bottom).frame(height: 70)
                }
            VStack(spacing: 8) {
                Text("A thought to carry").font(.sans(12, .semibold, relativeTo: .caption)).foregroundStyle(palette.accent)
                Text(ripple.memo).font(.lora(20))
                if !note.isEmpty { Text("“\(note)”").font(.voice(15, relativeTo: .body)).foregroundStyle(palette.accent) }
                if !from.isEmpty { Text("from \(from)").font(.sans(12.5, .medium, relativeTo: .caption)).foregroundStyle(palette.accent) }
                HStack(spacing: 8) {
                    Image("Enso").resizable().scaledToFit().frame(width: 15, height: 15)
                    Text("AWAKE").font(.wordmark(11)).tracking(3)
                }
                .padding(.top, 8)
            }
            .multilineTextAlignment(.center)
            .padding(.horizontal, 18).padding(.bottom, 18)
        }
        .foregroundStyle(palette.ink)
        .background(palette.base)
        .accessibilityElement(children: .combine)
    }
}

private struct ShareSheet: UIViewControllerRepresentable {
    let url: URL
    let done: (Bool) -> Void

    func makeUIViewController(context: Context) -> UIActivityViewController {
        let controller = UIActivityViewController(activityItems: [url], applicationActivities: nil)
        controller.completionWithItemsHandler = { _, completed, _, _ in done(completed) }
        return controller
    }

    func updateUIViewController(_ controller: UIActivityViewController, context: Context) {}
}
