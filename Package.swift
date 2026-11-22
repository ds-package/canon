// swift-tools-version: 5.9
// Canon 모바일 Swift Package다. 배치와 범위는 docs/decisions/mobile-foundation.md와 docs/decisions/mobile-tokens.md가 정한다.
import PackageDescription

let package = Package(
    name: "Canon",
    platforms: [.iOS(.v16)],
    products: [
        .library(name: "CanonTokens", targets: ["CanonTokens"]),
    ],
    targets: [
        // Sources/CanonTokens/Generated/는 packages/tokens/scripts/build-mobile.js가 만든다.
        .target(name: "CanonTokens", path: "Sources/CanonTokens"),
    ]
)
