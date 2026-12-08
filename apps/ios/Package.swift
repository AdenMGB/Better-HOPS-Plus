// swift-tools-version: 6.0

import PackageDescription

let package = Package(
    name: "BetterHOPSPlus",
    platforms: [
        .iOS(.v17),
        .macOS(.v14),
    ],
    products: [
        .library(
            name: "BetterHOPSPlus",
            targets: ["BetterHOPSPlus"]
        ),
    ],
    targets: [
        .target(
            name: "BetterHOPSPlus"
        ),
        .testTarget(
            name: "BetterHOPSPlusTests",
            dependencies: ["BetterHOPSPlus"]
        ),
    ]
)