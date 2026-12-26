import SwiftUI
import UIKit
import XCTest
@testable import CanonTokens

/// 렌더링 중 environment 값을 밖으로 꺼내는 상자다.
private final class Captured<Value> {
    var values: [Value] = []
}

private struct ThemeProbe: View {
    let captured: Captured<CanonColors>
    @Environment(\.canonTheme) private var theme
    @Environment(\.colorScheme) private var colorScheme

    var body: some View {
        captured.values.append(theme.colors(colorScheme))
        return Color.clear.frame(width: 1, height: 1)
    }
}

@MainActor
final class CanonThemeTests: XCTestCase {
    private var failures: [String] = []
    private var previousHandler: ((String) -> Void)?

    override func setUp() {
        super.setUp()
        failures = []
        previousHandler = CanonDebug.failureHandler
        CanonDebug.failureHandler = { [unowned self] in failures.append($0) }
    }

    override func tearDown() {
        if let previousHandler { CanonDebug.failureHandler = previousHandler }
        super.tearDown()
    }

    private func render(_ view: some View) {
        let renderer = ImageRenderer(content: view)
        XCTAssertNotNil(renderer.uiImage)
    }

    func testAxisSelectionUsesTheModePalettes() {
        let warm = CanonTheme(tint: .warm, shape: .sharp)
        XCTAssertEqual(warm.light, CanonColors.light(tint: .warm, brand: .default))
        XCTAssertEqual(warm.dark, CanonColors.dark(tint: .warm, brand: .default))
        XCTAssertEqual(warm.radius, CanonRadius.sharp)
        XCTAssertNotEqual(CanonTheme().light.surfaceDefault, warm.light.surfaceDefault)
        XCTAssertEqual(CanonTheme().light.statusInformativeDefault, warm.light.statusInformativeDefault)
    }

    func testColorsFollowTheAppearance() {
        let theme = CanonTheme()
        XCTAssertEqual(theme.colors(.light), theme.light)
        XCTAssertEqual(theme.colors(.dark), theme.dark)
        XCTAssertNotEqual(theme.light.backgroundDefault, theme.dark.backgroundDefault)
    }

    func testEnvironmentDefaultsToTheRootModes() {
        let captured = Captured<CanonColors>()
        render(ThemeProbe(captured: captured))
        XCTAssertEqual(captured.values.last, CanonTheme().light)
    }

    func testRootModifierAndColorSchemeReachDescendants() {
        let captured = Captured<CanonColors>()
        render(ThemeProbe(captured: captured).canonTheme(tint: .warm).environment(\.colorScheme, .dark))
        XCTAssertEqual(captured.values.last, CanonTheme(tint: .warm).dark)
        XCTAssertEqual(failures, [])
    }

    func testNestedThemeCallFailsTheDebugCheck() {
        let captured = Captured<CanonColors>()
        render(ThemeProbe(captured: captured).canonTheme(tint: .warm).canonTheme())
        XCTAssertEqual(failures.count, 1)
    }

    func testPretendardRegistersWithThePostScriptNamesTheTokensUse() {
        CanonFonts.register()
        CanonFonts.register()
        for name in CanonFonts.postScriptNames {
            XCTAssertEqual(UIFont(name: name, size: 16)?.fontName, name)
        }
        let used = [CanonTypography.display48, CanonTypography.heading20, CanonTypography.body16, CanonTypography.label16, CanonTypography.caption12].map(\.fontName)
        XCTAssertTrue(Set(used).isSubset(of: Set(CanonFonts.postScriptNames)))
    }

    func testTextMetricsAtTheDefaultSize() {
        let heading = CanonTextMetrics(style: CanonTypography.heading36, dynamicTypeSize: .large)
        XCTAssertEqual(heading.fontSize, 36, accuracy: 0.01)
        XCTAssertEqual(heading.lineHeight, 48, accuracy: 0.01)
        XCTAssertEqual(heading.tracking, -0.36, accuracy: 0.001)
        let font = UIFont(name: "Pretendard-SemiBold", size: 36)!
        XCTAssertEqual(heading.lineSpacing, 48 - font.lineHeight, accuracy: 0.01)
        XCTAssertEqual(heading.verticalPadding, heading.lineSpacing / 2, accuracy: 0.001)
    }

    func testTextMetricsScaleWithDynamicType() {
        let large = CanonTextMetrics(style: CanonTypography.body16, dynamicTypeSize: .large)
        let huge = CanonTextMetrics(style: CanonTypography.body16, dynamicTypeSize: .accessibility5)
        XCTAssertGreaterThan(huge.fontSize, large.fontSize * 2)
        XCTAssertGreaterThan(huge.lineHeight, large.lineHeight * 2)
        XCTAssertGreaterThanOrEqual(huge.lineSpacing, 0)
        // 큰 제목은 본문보다 덜 커진다.
        let title = CanonTextMetrics(style: CanonTypography.heading36, dynamicTypeSize: .accessibility5)
        XCTAssertLessThan(title.fontSize / 36, huge.fontSize / 16)
    }

    func testModifiersRender() {
        render(
            Text("Canon")
                .canonTextStyle(CanonTypography.body16)
                .canonShadow(CanonShadow.shadowMd, in: RoundedRectangle(cornerRadius: CanonTheme().radius.radiusMd))
                .canonTheme()
        )
        XCTAssertEqual(failures, [])
    }
}
