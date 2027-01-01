import SwiftUI

/// Fills its space with a painting, keeping the painting's point of interest in view.
struct FocusedPainting: View {
    let art: Ripple.Art
    var maxPixels = 1000
    /// Where the painting's top sits when there is height to spare: 0 keeps the top, 1 the bottom.
    var vertical: CGFloat = 0.5

    var body: some View {
        GeometryReader { geo in
            if let image = Picture.bundled(art.image, maxPixels: maxPixels) {
                let scale = max(geo.size.width / image.size.width, geo.size.height / image.size.height)
                let w = image.size.width * scale, h = image.size.height * scale
                Image(uiImage: image).resizable()
                    .frame(width: w, height: h)
                    .offset(x: min(0, max(geo.size.width - w, geo.size.width / 2 - w * art.focus)), y: (geo.size.height - h) * vertical)
            }
        }
        .accessibilityHidden(true)
    }
}
