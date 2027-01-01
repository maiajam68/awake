// swift-tools-version:5.9
// Only for testing the shared logic quickly with `swift test`. The app itself is AWAKE.xcodeproj.
import PackageDescription

let package = Package(
    name: "AwakeCore",
    platforms: [.iOS(.v17), .macOS(.v14)],
    targets: [
        .target(name: "AwakeCore", path: "Shared/Core"),
        .testTarget(name: "AwakeCoreTests", dependencies: ["AwakeCore"], path: "Tests"),
    ]
)
