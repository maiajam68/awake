import SwiftUI

struct RootView: View {
    @Environment(AppModel.self) private var model
    @State private var opening = true

    var body: some View {
        @Bindable var model = model
        ZStack {
            SceneView()
            screen
                .transition(.opacity)
                .safeAreaInset(edge: .top, spacing: 0) { Color.clear.frame(height: 62) }
            VStack { Header(); Spacer() }
            PassedOnMoment()
            VStack { Spacer(); notices }
            if opening { Opening { withAnimation(.easeOut(duration: 1)) { opening = false } }.transition(.opacity).zIndex(5) }
        }
        .dynamicTypeSize(...DynamicTypeSize.accessibility2)
        .preferredColorScheme(.light)
        .sheet(item: $model.draft) { MomentSheet(draft: $0).awakeSheet(model.palette) }
        .sheet(isPresented: $model.showsSettings) { SettingsSheet().awakeSheet(model.palette) }
        .sheet(isPresented: $model.showsGift) { GiftSheet(ripple: model.ripple).awakeSheet(model.palette) }
        .environment(\.palette, model.palette)
        .tint(model.palette.accent)
    }

    @ViewBuilder private var screen: some View {
        switch model.screen {
        case .today: TodayView()
        case .listening: ListeningView()
        case .reading: ReadingView()
        case .settled: SettledView().id(model.ripple.id)
        case .library: LibraryView()
        case .garden: GardenView()
        }
    }

    @ViewBuilder private var notices: some View {
        let palette = model.palette
        if let removed = model.removed {
            HStack(spacing: 14) {
                Text(removed.kind == .ripple ? "Thought removed" : "Moment removed")
                Button("Undo") { model.undoRemove() }.font(.sans(14.5, .semibold)).frame(minHeight: 44)
            }
            .font(.sans(14.5))
            .foregroundStyle(palette.base)
            .tint(palette.base)
            .padding(.horizontal, 20)
            .background(palette.ink, in: .capsule)
            .padding(.bottom, 16)
            .transition(.opacity)
        } else if let toast = model.toast {
            Text(toast)
                .font(.sans(14.5))
                .multilineTextAlignment(.center)
                .foregroundStyle(palette.base)
                .padding(.horizontal, 20).padding(.vertical, 12)
                .background(palette.ink, in: .rect(cornerRadius: 22))
                .padding(.horizontal, 24).padding(.bottom, 16)
                .transition(.opacity)
                .allowsHitTesting(false)
        }
    }
}

extension View {
    func awakeSheet(_ palette: Palette) -> some View {
        environment(\.palette, palette)
            .tint(palette.accent)
            .presentationBackground(palette.base)
            .presentationCornerRadius(26)
            .preferredColorScheme(.light)
    }
}

private struct Header: View {
    @Environment(AppModel.self) private var model
    @Environment(\.palette) private var palette

    private var quiet: Bool { model.screen == .listening || model.screen == .reading }

    var body: some View {
        ZStack {
            HStack(spacing: 6) {
                Button { model.showToday() } label: {
                    Image("Enso").resizable().scaledToFit().frame(width: 28, height: 28)
                        .frame(width: 44, height: 44).background(palette.chip, in: .circle)
                }
                .buttonStyle(.plain)
                .accessibilityLabel("AWAKE, today’s Ripple")
                Spacer()
                RoundButton(symbol: "slider.horizontal.3", label: "Settings") { model.showsSettings = true }
                RoundButton(symbol: model.screen == .library ? "xmark" : "square.grid.2x2", label: model.screen == .library ? "Close all Ripples" : "All Ripples") {
                    model.go(model.screen == .library ? .today : .library)
                }
            }
            HStack(spacing: 2) {
                tab("Today", selected: model.screen != .garden) { model.showToday() }
                tab("Garden", selected: model.screen == .garden) { model.go(.garden) }
            }
            .padding(4)
            .background(palette.chip, in: .capsule)
            .opacity(quiet ? 0 : 1)
            .allowsHitTesting(!quiet)
            .accessibilityHidden(quiet)
            .animation(.easeInOut(duration: 0.5), value: quiet)
        }
        .dynamicTypeSize(...DynamicTypeSize.xLarge)
        .padding(.horizontal, 14)
        .padding(.top, 6)
    }

    private func tab(_ title: String, selected: Bool, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Text(title)
                .font(.sans(14.5, .medium))
                .foregroundStyle(selected ? palette.base : palette.ink)
                .padding(.horizontal, 13)
                .frame(minHeight: 36)
                .background(selected ? palette.ink : .clear, in: .capsule)
                .contentShape(.capsule)
        }
        .buttonStyle(.plain)
        .accessibilityAddTraits(selected ? .isSelected : [])
    }
}

/// The ensō draws itself: fully on the first opening of a day, briefly after that.
private struct Opening: View {
    @Environment(\.accessibilityReduceMotion) private var still
    @State private var angle = 0.0
    @State private var named = false
    let done: () -> Void

    var body: some View {
        ZStack {
            Color.paper.ignoresSafeArea()
            Image("EnsoLarge").resizable().scaledToFit().frame(maxWidth: 210).mask(Wedge(degrees: angle))
            Text("AWAKE").font(.wordmark(26)).tracking(8).padding(.leading, 8).opacity(named ? 1 : 0)
        }
        .foregroundStyle(Color(hex: 0x303E50))
        .accessibilityHidden(true)
        .task {
            let day = Day.key(.now), first = UserDefaults.standard.integer(forKey: "last-opened") != day
            Prefs.set("last-opened", day)
            if first, !still {
                withAnimation(.timingCurve(0.45, 0.05, 0.3, 1, duration: 1.7).delay(0.2)) { angle = 360 }
                withAnimation(.easeOut(duration: 1).delay(1.1)) { named = true }
                try? await Task.sleep(for: .seconds(2.5))
            } else {
                angle = 360
                named = true
                try? await Task.sleep(for: .seconds(0.4))
            }
            done()
        }
    }

    private struct Wedge: Shape {
        var degrees: Double
        var animatableData: Double {
            get { degrees }
            set { degrees = newValue }
        }

        func path(in rect: CGRect) -> Path {
            guard degrees < 360 else { return Path(rect) }
            let center = CGPoint(x: rect.midX, y: rect.midY)
            var path = Path()
            path.move(to: center)
            path.addArc(center: center, radius: max(rect.width, rect.height), startAngle: .degrees(-4), endAngle: .degrees(-4 + degrees), clockwise: false)
            path.closeSubpath()
            return path
        }
    }
}

/// After a Ripple is passed on, it spreads across the screen once.
private struct PassedOnMoment: View {
    @Environment(AppModel.self) private var model
    @Environment(\.palette) private var palette
    @Environment(\.accessibilityReduceMotion) private var still
    @State private var showing = false
    @State private var spread = false

    var body: some View {
        ZStack {
            if showing {
                if !still {
                    ForEach(0..<4) { i in
                        Circle().stroke(palette.accent, lineWidth: 1.5)
                            .frame(width: 90, height: 90)
                            .scaleEffect(spread ? 12 : 0.2)
                            .opacity(spread ? 0 : 0.75)
                            .animation(.easeOut(duration: 3.2).delay(Double(i) * 0.45), value: spread)
                    }
                }
                VStack(spacing: 6) {
                    Text("Your ripple is on its way").font(.voice(27)).foregroundStyle(palette.ink)
                    Text("A thought for someone, carried by you.").font(.sans(15)).foregroundStyle(palette.soft)
                }
                .multilineTextAlignment(.center)
                .padding(.horizontal, 28).padding(.vertical, 22)
                .background(palette.chip, in: .rect(cornerRadius: 24))
                .padding(.horizontal, 20)
                .transition(.opacity)
            }
        }
        .allowsHitTesting(false)
        .task(id: model.passedOn) {
            guard model.passedOn > 0 else { return }
            spread = false
            withAnimation(.easeOut(duration: 0.7)) { showing = true }
            try? await Task.sleep(for: .seconds(0.05))
            spread = true
            try? await Task.sleep(for: .seconds(3.6))
            withAnimation(.easeOut(duration: 0.8)) { showing = false }
        }
    }
}
