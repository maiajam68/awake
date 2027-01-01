import SwiftUI

extension EnvironmentValues {
    @Entry var palette = Palette(.winter)
}

struct PrimaryButton: ButtonStyle {
    @Environment(\.palette) private var palette
    @Environment(\.isEnabled) private var isEnabled

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.sans(16, .bold))
            .foregroundStyle(palette.base)
            .padding(.horizontal, 24)
            .frame(minHeight: 54)
            .background(palette.ink, in: .capsule)
            .opacity(isEnabled ? 1 : 0.35)
            .scaleEffect(configuration.isPressed ? 0.97 : 1)
            .animation(.easeOut(duration: 0.25), value: configuration.isPressed)
    }
}

struct SoftButton: ButtonStyle {
    @Environment(\.palette) private var palette
    var height: CGFloat = 54

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.sans(height < 50 ? 14.5 : 16, .medium))
            .foregroundStyle(palette.ink)
            .padding(.horizontal, height < 50 ? 16 : 22)
            .frame(minHeight: height)
            .background(configuration.isPressed ? palette.base : palette.chip, in: .capsule)
    }
}

/// A round 44-point button with an icon.
struct RoundButton: View {
    @Environment(\.palette) private var palette
    let symbol: String
    let label: String
    var size: CGFloat = 44
    var filled = false
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            Image(systemName: symbol)
                .font(.system(size: size * 0.38, weight: filled ? .medium : .regular))
                .contentTransition(.symbolEffect(.replace))
                .foregroundStyle(filled ? palette.base : palette.ink)
                .frame(width: size, height: size)
                .background(filled ? palette.ink : palette.chip, in: .circle)
        }
        .buttonStyle(.plain)
        .accessibilityLabel(label)
    }
}

/// "— Today's Ripple —"
struct Eyebrow: View {
    @Environment(\.palette) private var palette
    let text: String

    var body: some View {
        HStack(spacing: 8) {
            Rectangle().frame(width: 22, height: 1)
            Text(text).font(.sans(14, .medium, relativeTo: .footnote)).multilineTextAlignment(.center)
            Rectangle().frame(width: 22, height: 1)
        }
        .foregroundStyle(palette.accent)
    }
}

struct TextLink: View {
    @Environment(\.palette) private var palette
    let title: String
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            Text(title).font(.sans(14.5, relativeTo: .footnote)).underline().foregroundStyle(palette.soft).frame(minHeight: 44)
        }
        .buttonStyle(.plain)
    }
}

/// Content rises into place, one piece after another.
struct Rise: ViewModifier {
    @Environment(\.accessibilityReduceMotion) private var still
    @State private var shown = false
    let order: Int

    func body(content: Content) -> some View {
        content
            .opacity(shown ? 1 : 0)
            .offset(y: shown || still ? 0 : 14)
            .onAppear {
                withAnimation(.easeOut(duration: still ? 0.3 : 1.1).delay(still ? 0 : Double(order) * 0.15)) { shown = true }
            }
    }
}

extension View {
    func rise(_ order: Int) -> some View { modifier(Rise(order: order)) }

    /// Keeps text readable where it crosses a painting.
    func halo() -> some View {
        shadow(color: .paper.opacity(0.95), radius: 10).shadow(color: .paper.opacity(0.8), radius: 3)
    }
}

/// The two brush strokes under the closing thought, drawn as you watch.
struct BrushStroke: View {
    @Environment(\.accessibilityReduceMotion) private var still
    @Environment(\.palette) private var palette
    @State private var drawn: CGFloat = 0

    var body: some View {
        ZStack {
            Stroke {
                $0.move(to: CGPoint(x: 4, y: 14))
                $0.addCurve(to: CGPoint(x: 154, y: 6), control1: CGPoint(x: 44, y: 8), control2: CGPoint(x: 94, y: 5))
                $0.addCurve(to: CGPoint(x: 336, y: 4), control1: CGPoint(x: 214, y: 7), control2: CGPoint(x: 274, y: 10))
            }
                .trim(from: 0, to: drawn).stroke(style: .init(lineWidth: 2.4, lineCap: .round))
            Stroke {
                $0.move(to: CGPoint(x: 60, y: 18))
                $0.addCurve(to: CGPoint(x: 230, y: 16), control1: CGPoint(x: 110, y: 15), control2: CGPoint(x: 170, y: 14))
            }
                .trim(from: 0, to: drawn).stroke(style: .init(lineWidth: 1.1, lineCap: .round)).opacity(0.55)
        }
        .foregroundStyle(palette.ink)
        .frame(maxWidth: 260)
        .frame(height: 22)
        .accessibilityHidden(true)
        .onAppear {
            if still { drawn = 1 } else { withAnimation(.easeInOut(duration: 2.2).delay(0.9)) { drawn = 1 } }
        }
    }

    private struct Stroke: Shape {
        let draw: (inout Path) -> Void

        func path(in rect: CGRect) -> Path {
            var path = Path()
            draw(&path)
            return path.applying(CGAffineTransform(scaleX: rect.width / 340, y: rect.height / 22))
        }
    }
}

/// A screen of text that sits at the bottom on phones and beside the painting on wide screens, and scrolls when it must.
struct Stage<Content: View>: View {
    @Environment(AppModel.self) private var model
    var maxWidth: CGFloat = 600
    @ViewBuilder let content: Content

    var body: some View {
        GeometryReader { geo in
            let layout = SceneLayout(size: geo.size, art: model.art, aspect: model.artAspect)
            ScrollView {
                VStack(spacing: 0) { content }
                    .multilineTextAlignment(.center)
                    .frame(maxWidth: maxWidth)
                    .padding(.horizontal, 22)
                    .padding(.bottom, layout.isWide ? 24 : 12)
                    .frame(width: layout.isWide ? layout.column.width : geo.size.width)
                    .frame(minHeight: geo.size.height, alignment: layout.isWide ? .center : .bottom)
                    .padding(.leading, layout.isWide ? layout.column.minX : 0)
                    .frame(width: geo.size.width, alignment: .leading)
                    .contentShape(Rectangle())
                    .gesture(SpatialTapGesture(coordinateSpace: .global).onEnded { model.drop(at: $0.location) })
            }
            .scrollBounceBehavior(.basedOnSize)
            .scrollIndicators(.hidden)
        }
    }
}
