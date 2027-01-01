import ImageIO
import UIKit

/// Paintings and narration are bundled once, in the app. The widget reads them from there.
enum Resources {
    static let bundle: Bundle = {
        let own = Bundle.main
        guard own.bundleURL.pathExtension == "appex" else { return own }
        // AWAKE.app/PlugIns/AwakeWidgets.appex
        let app = own.bundleURL.deletingLastPathComponent().deletingLastPathComponent()
        return Bundle(url: app) ?? own
    }()

    static func url(_ path: String) -> URL { bundle.bundleURL.appendingPathComponent(path) }

    static let library: RippleLibrary = {
        guard let url = Bundle.main.url(forResource: "ripples", withExtension: "json"),
              let data = try? Data(contentsOf: url),
              let library = try? JSONDecoder().decode(RippleLibrary.self, from: data)
        else { fatalError("ripples.json is missing or unreadable. Run ios/Tools/export-content.mjs.") }
        return library
    }()
}

enum Picture {
    private static let cache: NSCache<NSString, UIImage> = {
        let cache = NSCache<NSString, UIImage>()
        cache.totalCostLimit = 60_000_000
        return cache
    }()

    /// A bundled painting, decoded no larger than needed (widgets have little memory).
    static func bundled(_ path: String, maxPixels: Int = 1672) -> UIImage? {
        load(Resources.url(path), maxPixels: maxPixels)
    }

    static func load(_ url: URL, maxPixels: Int) -> UIImage? {
        let key = "\(url.path)#\(maxPixels)" as NSString
        if let hit = cache.object(forKey: key) { return hit }
        guard let source = CGImageSourceCreateWithURL(url as CFURL, nil), let image = downsample(source, maxPixels) else { return nil }
        cache.setObject(image, forKey: key, cost: Int(image.size.width * image.size.height * 4))
        return image
    }

    static func forgetAll() { cache.removeAllObjects() }

    static func downsample(_ data: Data, maxPixels: Int) -> UIImage? {
        CGImageSourceCreateWithData(data as CFData, nil).flatMap { downsample($0, maxPixels) }
    }

    private static func downsample(_ source: CGImageSource, _ maxPixels: Int) -> UIImage? {
        let options: [CFString: Any] = [
            kCGImageSourceCreateThumbnailFromImageAlways: true,
            kCGImageSourceCreateThumbnailWithTransform: true,
            kCGImageSourceShouldCacheImmediately: true,
            kCGImageSourceThumbnailMaxPixelSize: maxPixels,
        ]
        return CGImageSourceCreateThumbnailAtIndex(source, 0, options as CFDictionary).map { UIImage(cgImage: $0) }
    }
}
