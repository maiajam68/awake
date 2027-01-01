import SwiftUI

extension Color {
    init(hex: UInt32) {
        self.init(.sRGB, red: Double(hex >> 16 & 255) / 255, green: Double(hex >> 8 & 255) / 255, blue: Double(hex & 255) / 255)
    }

    /// The warm white the paintings are made on.
    static let paper = Color(hex: 0xFBFAF7)
}

/// The website's season colours (css/app.css).
struct Palette: Equatable {
    let base, surface, accent, ink: Color

    var chip: Color { base.opacity(0.86) }
    var soft: Color { ink.opacity(0.78) }
    var line: Color { ink.opacity(0.15) }

    init(_ season: Season) {
        switch season {
        case .spring: (base, surface, accent, ink) = (Color(hex: 0xFAF2EE), Color(hex: 0xECD9D2), Color(hex: 0x865F57), Color(hex: 0x654B46))
        case .summer: (base, surface, accent, ink) = (Color(hex: 0xF2F1E9), Color(hex: 0xDADCCB), Color(hex: 0x5E6A54), Color(hex: 0x343D30))
        case .autumn: (base, surface, accent, ink) = (Color(hex: 0xF7F0E5), Color(hex: 0xE4D5BE), Color(hex: 0x91694F), Color(hex: 0x574437))
        case .winter: (base, surface, accent, ink) = (Color(hex: 0xF0F1F3), Color(hex: 0xD4DFE6), Color(hex: 0x50657A), Color(hex: 0x303E50))
        }
    }
}

extension Font {
    static func lora(_ size: CGFloat, relativeTo style: TextStyle = .title2) -> Font { .custom("Lora-Medium", size: size, relativeTo: style) }
    static func voice(_ size: CGFloat, strong: Bool = false, relativeTo style: TextStyle = .title2) -> Font {
        .custom(strong ? "Literata-SemiBoldItalic" : "Literata-MediumItalic", size: size, relativeTo: style)
    }
    static func wordmark(_ size: CGFloat) -> Font { .custom("Marcellus-Regular", size: size, relativeTo: .caption) }

    enum SansWeight: String { case regular = "FigtreeLight-Regular", medium = "FigtreeLight-Medium", semibold = "FigtreeLight-SemiBold", bold = "FigtreeLight-Bold" }
    static func sans(_ size: CGFloat, _ weight: SansWeight = .regular, relativeTo style: TextStyle = .body) -> Font {
        .custom(weight.rawValue, size: size, relativeTo: style)
    }
}
