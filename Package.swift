// swift-tools-version: 5.9
// Canon 모바일 Swift Package다. 배치와 범위는 docs/decisions/mobile-foundation.md와 docs/decisions/mobile-tokens.md가 정한다.
import PackageDescription

let package = Package(
    name: "Canon",
    platforms: [.iOS(.v16)],
    products: [
        .library(name: "CanonTokens", targets: ["CanonTokens"]),
        .library(name: "CanonUI", targets: ["CanonUI"]),
    ],
    targets: [
        // Sources/CanonTokens/Generated/는 packages/tokens/scripts/build-mobile.js가 만든다.
        // Resources/는 수정하지 않은 Pretendard OTF 네 개와 OFL 라이선스다(docs/decisions/mobile-tokens.md 결정 14).
        .target(
            name: "CanonTokens",
            path: "Sources/CanonTokens",
            resources: [.process("Resources")]
        ),
        // 컴포넌트다. 토큰은 CanonTokens의 CanonTheme 진입점으로만 읽는다(docs/decisions/mobile-components.md).
        .target(
            name: "CanonUI",
            dependencies: ["CanonTokens"],
            path: "Sources/CanonUI",
            // Resources/는 Checkbox 아이콘 path를 옮겨 온 Phosphor의 MIT 라이선스다.
            resources: [.process("Resources")]
        ),
        .testTarget(
            name: "CanonUITests",
            dependencies: ["CanonUI", "CanonTokens"],
            path: "Tests/CanonUITests"
        ),
        .testTarget(
            name: "CanonTokensTests",
            dependencies: ["CanonTokens"],
            path: "Tests/CanonTokensTests"
        ),
    ]
)
