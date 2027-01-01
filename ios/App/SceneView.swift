import SwiftUI

/// Where the painting and the text go, for any window.
struct SceneLayout {
    let isWide: Bool
    /// The painting, in the coordinates of the full screen below the header.
    let painting: CGRect
    /// The quiet part of the painting, for text on wide screens.
    let column: CGRect

    init(size: CGSize, art: Ripple.Art, aspect: CGFloat, top: CGFloat = 0) {
        isWide = size.width > size.height * 0.95
        let height = max(1, size.height - top)
        if isWide {
            let w = max(size.width, height * aspect), h = w / aspect
            let left = min(0, max(size.width - w, (size.width - w) * 0.2))
            painting = CGRect(x: left, y: top, width: w, height: h)
            // At least 360 points, kept on screen.
            var x0 = max(0, left + w * art.text[0]), x1 = min(size.width, left + w * art.text[1])
            if x1 - x0 < 360 {
                let middle = min(max((x0 + x1) / 2, 180), size.width - 180)
                (x0, x1) = (middle - 180, middle + 180)
            }
            column = CGRect(x: x0, y: 0, width: x1 - x0, height: size.height)
        } else {
            let h = min(height * 0.64, size.width * 1.1), w = h * aspect
            let left = w <= size.width ? (size.width - w) / 2 : min(0, max(size.width - w, size.width / 2 - w * art.focus))
            painting = CGRect(x: left, y: top, width: w, height: h)
            column = CGRect(origin: .zero, size: size)
        }
    }
}

/// The living painting: it breathes, mist drifts, light flickers and water answers a touch.
struct SceneView: View {
    @Environment(AppModel.self) private var model
    @Environment(\.accessibilityReduceMotion) private var still

    /// How much paper lies over the painting, so that words stay clear.
    private var veil: Double {
        switch model.screen {
        case .today, .library, .garden: return 0.5
        case .listening, .settled: return 0.85
        case .reading: return 0.9
        }
    }

    var body: some View {
        GeometryReader { geo in
            let art = model.art
            let image = Picture.bundled(art.image)
            let layout = SceneLayout(size: geo.size, art: art, aspect: model.artAspect, top: geo.safeAreaInsets.top + 58)
            ZStack(alignment: .topLeading) {
                Color.paper
                Painting(art: art, image: image, still: still)
                    .frame(width: layout.painting.width, height: layout.painting.height)
                    .offset(x: layout.painting.minX, y: layout.painting.minY)
                    .id(art.image)
                    .transition(.opacity)
                edges(layout, geo.size)
                veilView(layout, geo.size)
                WaterView(rings: model.rings, still: still)
            }
            .frame(width: geo.size.width, height: geo.size.height, alignment: .topLeading)
            .clipped()
            .ignoresSafeArea()
        }
        .ignoresSafeArea()
        .accessibilityHidden(true)
    }

    /// The painting melts into the paper at its top and bottom.
    @ViewBuilder private func edges(_ layout: SceneLayout, _ size: CGSize) -> some View {
        let p = layout.painting
        LinearGradient(colors: [.paper, .paper.opacity(0)], startPoint: .top, endPoint: .bottom)
            .frame(width: size.width, height: max(24, p.height * 0.06))
            .offset(y: p.minY)
        if !layout.isWide {
            LinearGradient(stops: [.init(color: .paper.opacity(0), location: 0), .init(color: .paper, location: 0.95)], startPoint: .top, endPoint: .bottom)
                .frame(width: size.width, height: p.height * 0.24)
                .offset(y: p.minY + p.height * 0.765)
        }
    }

    @ViewBuilder private func veilView(_ layout: SceneLayout, _ size: CGSize) -> some View {
        Group {
            if model.screen == .reading {
                Color.paper
            } else if layout.isWide {
                EllipticalGradient(colors: [.paper.opacity(0.95), .paper.opacity(0)])
                    .frame(width: layout.column.width * 1.7, height: size.height * 1.3)
                    .position(x: layout.column.midX, y: size.height / 2)
            } else {
                LinearGradient(stops: [.init(color: .paper, location: 0), .init(color: .paper, location: 0.34), .init(color: .paper.opacity(0), location: 0.7)],
                               startPoint: .bottom, endPoint: .top)
            }
        }
        .opacity(veil)
        .animation(.easeInOut(duration: 1.2), value: model.screen)
    }
}

private struct Painting: View {
    let art: Ripple.Art
    let image: UIImage?
    let still: Bool
    @State private var moved = false

    var body: some View {
        GeometryReader { geo in
            let w = geo.size.width, h = geo.size.height
            ZStack {
                if let image { Image(uiImage: image).resizable() }
                if let glow = art.glow {
                    let side = w * glow[2] / 100
                    RadialGradient(colors: [Color(hex: 0xFFDE96).opacity(0.55), Color(hex: 0xFFD68C).opacity(0.18), Color(hex: 0xFFD68C).opacity(0)],
                                   center: .center, startRadius: 0, endRadius: side / 2)
                        .frame(width: side, height: side)
                        .opacity(moved ? 0.95 : 0.4)
                        .animation(loop(3.4), value: moved)
                        .position(x: w * glow[0] / 100, y: h * glow[1] / 100)
                }
                if let lantern = art.lantern, let picture = Picture.bundled(lantern.image, maxPixels: 600) {
                    let lw = w * lantern.box[2] / 100, lh = h * lantern.box[3] / 100
                    Image(uiImage: picture).resizable()
                        .frame(width: lw, height: lh)
                        .rotationEffect(.degrees(still ? 0 : moved ? 2.6 : -2.6), anchor: UnitPoint(x: lantern.pivot / 100, y: 0))
                        .animation(loop(4.6), value: moved)
                        .position(x: w * lantern.box[0] / 100 + lw / 2, y: h * lantern.box[1] / 100 + lh / 2)
                }
                mist(w * 0.7, h * 0.22, x: w * 0.55, y: h * 0.66, travel: w * 0.15, seconds: 26)
                mist(w * 0.48, h * 0.14, x: w * 0.6, y: h * 0.74, travel: -w * 0.11, seconds: 32)
                if art.steam, !still { Steam() }
            }
            .scaleEffect(moved && !still ? 1.06 : 1, anchor: UnitPoint(x: art.focus, y: 0))
            .animation(loop(34), value: moved)
        }
        .onAppear { if !still { moved = true } }
    }

    private func loop(_ seconds: Double) -> Animation? {
        still ? nil : .easeInOut(duration: seconds).repeatForever(autoreverses: true)
    }

    private func mist(_ width: CGFloat, _ height: CGFloat, x: CGFloat, y: CGFloat, travel: CGFloat, seconds: Double) -> some View {
        EllipticalGradient(colors: [Color(hex: 0xFCFAF5).opacity(0.8), Color(hex: 0xFCFAF5).opacity(0)])
            .frame(width: width, height: height)
            .offset(x: moved ? travel : -travel)
            .animation(loop(seconds), value: moved)
            .position(x: x, y: y)
    }
}

/// Steam over the autumn tea bowl.
private struct Steam: View {
    var body: some View {
        TimelineView(.animation(minimumInterval: 1 / 30)) { timeline in
            Canvas { context, size in
                let t = timeline.date.timeIntervalSinceReferenceDate
                let w = size.width, h = size.height
                for strand in 0..<3 {
                    let phase = Double(strand) * 2.1
                    let x0 = (0.257 + Double(strand - 1) * 0.006) * w, y0 = 0.79 * h
                    var from = CGPoint(x: x0, y: y0)
                    for step in 1...24 {
                        let q = Double(step) / 24
                        let sway = sin(q * 5.2 - t * 0.9 + phase) * q * 0.018 * h + sin(t * 0.37 + phase) * q * 0.01 * h
                        let to = CGPoint(x: x0 + sway, y: y0 - q * 0.15 * h)
                        let alpha = pow(max(0, sin(q * .pi)), 1.3) * (0.34 + 0.1 * sin(t * 0.6 + phase))
                        var line = Path()
                        line.move(to: from)
                        line.addLine(to: to)
                        context.stroke(line, with: .color(Color(hex: 0xAFB2B9).opacity(alpha)),
                                       style: StrokeStyle(lineWidth: (1 - q * 0.6) * h / 260, lineCap: .round))
                        from = to
                    }
                }
            }
        }
    }
}

/// Three rings that widen and fade wherever the painting is touched.
private struct WaterView: View {
    let rings: [WaterRing]
    let still: Bool
    @State private var settled = true

    var body: some View {
        TimelineView(.animation(paused: settled)) { timeline in
            Canvas { context, _ in
                for ring in rings {
                    let age = still ? 1.2 : timeline.date.timeIntervalSince(ring.start)
                    for k in 0..<3 {
                        let p = (age - Double(k) * 0.5) / 4
                        guard p > 0, p < 1 else { continue }
                        let radius = ring.radius * (1 - pow(1 - p, 3))
                        let box = CGRect(x: ring.point.x - radius, y: ring.point.y - radius * 0.3, width: radius * 2, height: radius * 0.6)
                        context.stroke(Path(ellipseIn: box), with: .color(Color(hex: 0x7692AA).opacity(pow(1 - p, 1.8) * 0.65)), lineWidth: 1.3)
                    }
                }
            }
        }
        .opacity(still && settled ? 0 : 1)
        .allowsHitTesting(false)
        .task(id: rings.last?.id) {
            guard !rings.isEmpty else { return }
            settled = false
            try? await Task.sleep(for: .seconds(still ? 1 : 6))
            if !Task.isCancelled { settled = true }
        }
    }
}
