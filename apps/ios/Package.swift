// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "BetterHOPSPlus",
    platforms: [.iOS(.v17)],
    products: [
        .executable(name: "BetterHOPSPlus", targets: ["BetterHOPSPlus"]),
    ],
    targets: [
        .executableTarget(
            name: "BetterHOPSPlus",
            path: "Sources/BetterHOPSPlus"
        ),
    ]
)