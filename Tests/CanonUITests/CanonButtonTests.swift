import SwiftUI
import UIKit
import XCTest
@testable import CanonTokens
@testable import CanonUI

/// ImageRenderer 결과를 sRGB RGBA8로 다시 그려 픽셀을 읽는다.
private struct Bitmap {
    let width: Int
    let height: Int
    private let bytes: [UInt8]

    init(_ image: UIImage) {
        let cgImage = image.cgImage!
        width = cgImage.width
        height = cgImage.height
        var data = [UInt8](repeating: 0, count: width * height * 4)
        let context = CGContext(
            data: &data, width: width, height: height, bitsPerComponent: 8, bytesPerRow: width * 4,
            space: CGColorSpace(name: CGColorSpace.sRGB)!,
            bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue
        )!
        context.draw(cgImage, in: CGRect(x: 0, y: 0, width: width, height: height))
        bytes = data
    }

    func rgba(_ x: Int, _ y: Int) -> [Int] {
        let offset = (y * width + x) * 4
        return (0..<4).map { Int(bytes[offset + $0]) }
    }

    /// x열에서 alpha가 있는 행의 수다.
    func opaqueRows(atX x: Int) -> Int {
        (0..<height).filter { rgba(x, $0)[3] > 0 }.count
    }

    /// y행에서 alpha가 있는 열의 수다.
    func opaqueColumns(atY y: Int) -> Int {
        (0..<width).filter { rgba($0, y)[3] > 0 }.count
    }
}

private func rgba(_ color: Color) -> [Int] {
    var r: CGFloat = 0, g: CGFloat = 0, b: CGFloat = 0, a: CGFloat = 0
    UIColor(color).getRed(&r, green: &g, blue: &b, alpha: &a)
    return [r, g, b, a].map { Int(($0 * 255).rounded()) }
}

@MainActor
final class CanonButtonTests: XCTestCase {
    private let light = CanonTheme().light
    private let dark = CanonTheme().dark

    private func bitmap(_ view: some View, scheme: ColorScheme = .light, dynamicTypeSize: DynamicTypeSize = .large) -> Bitmap {
        let renderer = ImageRenderer(content: view.environment(\.colorScheme, scheme).environment(\.dynamicTypeSize, dynamicTypeSize))
        renderer.scale = 1
        return Bitmap(renderer.uiImage!)
    }

    private func assertPixel(_ actual: [Int], _ expected: [Int], file: StaticString = #filePath, line: UInt = #line) {
        for (a, e) in zip(actual, expected) {
            XCTAssertLessThanOrEqual(abs(a - e), 2, "\(actual) != \(expected)", file: file, line: line)
        }
    }

    // MARK: 색 바인딩(React `styles.css`의 Button variant)

    func testPaletteFollowsTheReactVariants() {
        let primary = CanonButtonPalette(.primary, colors: light, disabled: false)
        XCTAssertEqual(primary.background, light.controlAccent)
        XCTAssertEqual(primary.foreground, light.textOnStatus)
        XCTAssertEqual(primary.border, .clear)
        XCTAssertEqual(primary.pressedOverlay, light.overlayPressedInverse)

        let secondary = CanonButtonPalette(.secondary, colors: light, disabled: false)
        XCTAssertEqual(secondary.background, light.controlNeutral)
        XCTAssertEqual(secondary.foreground, light.textDefault)
        XCTAssertEqual(secondary.border, .clear)
        XCTAssertEqual(secondary.pressedOverlay, light.overlayPressed)

        let quiet = CanonButtonPalette(.quiet, colors: light, disabled: false)
        XCTAssertEqual(quiet.background, .clear)
        XCTAssertEqual(quiet.foreground, light.textDefault)
        XCTAssertEqual(quiet.pressedOverlay, light.overlayPressed)

        let destructive = CanonButtonPalette(.destructive, colors: light, disabled: false)
        XCTAssertEqual(destructive.background, light.statusNegativeDefault)
        XCTAssertEqual(destructive.foreground, light.textOnStatus)
        XCTAssertEqual(destructive.pressedOverlay, light.overlayPressedInverse)

        let disabled = CanonButtonPalette(.destructive, colors: light, disabled: true)
        XCTAssertEqual(disabled.background, light.controlDisabled)
        XCTAssertEqual(disabled.foreground, light.textDisabled)
        XCTAssertEqual(disabled.border, light.borderDisabled)
        XCTAssertEqual(disabled.pressedOverlay, .clear)
    }

    // MARK: 렌더링

    func testPrimaryRendersTheAccentFillInLightAndDark() {
        let button = CanonButton("Save", variant: .primary) {}
        let lightBitmap = bitmap(button)
        assertPixel(lightBitmap.rgba(3, lightBitmap.height / 2), rgba(light.controlAccent))
        let darkBitmap = bitmap(button, scheme: .dark)
        assertPixel(darkBitmap.rgba(3, darkBitmap.height / 2), rgba(dark.controlAccent))
    }

    func testVariantFillsRender() {
        let destructive = bitmap(CanonButton("Delete", variant: .destructive) {})
        assertPixel(destructive.rgba(3, destructive.height / 2), rgba(light.statusNegativeDefault))
        let secondary = bitmap(CanonButton("Cancel") {})
        assertPixel(secondary.rgba(3, secondary.height / 2), rgba(light.controlNeutral))
        // secondary는 테두리 없이 control/neutral로 채운다. 보이는 영역의 왼쪽 끝 열도 채움 색이다.
        assertPixel(secondary.rgba(0, secondary.height / 2), rgba(light.controlNeutral))
        let quiet = bitmap(CanonButton("More", variant: .quiet) {})
        XCTAssertEqual(quiet.rgba(3, quiet.height / 2)[3], 0)
    }

    func testDisabledRendersTheDisabledFill() {
        let disabled = bitmap(CanonButton("Save") {}.disabled(true))
        assertPixel(disabled.rgba(3, disabled.height / 2), rgba(light.controlDisabled))
        // pending은 disabled여도 원래 색을 유지한다.
        let pending = bitmap(CanonButton("Save", variant: .primary, pending: true) {}.disabled(true))
        assertPixel(pending.rgba(3, pending.height / 2), rgba(light.controlAccent))
    }

    func testSizesKeepTheVisibleHeightAndTheTouchTarget() {
        let expected: [(CanonButtonSize, visible: Int, layout: Int)] = [(.sm, 32, 44), (.md, 40, 44), (.lg, 48, 48)]
        for (size, visible, layout) in expected {
            let image = bitmap(CanonButton("Save", size: size) {})
            XCTAssertEqual(image.height, layout, "\(size) layout height")
            XCTAssertEqual(image.opaqueRows(atX: image.width / 2), visible, "\(size) visible height")
        }
    }

    func testIconButtonDefaultsToSecondary() {
        let secondary = bitmap(CanonIconButton(Image(systemName: "xmark"), accessibilityLabel: "Close") {})
        assertPixel(secondary.rgba(4, 24), rgba(light.controlNeutral))
        let quiet = bitmap(CanonIconButton(Image(systemName: "xmark"), accessibilityLabel: "Close", variant: .quiet) {})
        XCTAssertEqual(quiet.rgba(4, 24)[3], 0)
    }

    func testIconButtonIsSquareAndRound() {
        let square = bitmap(CanonIconButton(Image(systemName: "xmark"), accessibilityLabel: "Close", size: .md) {})
        XCTAssertEqual(square.width, 44)
        XCTAssertEqual(square.height, 44)
        XCTAssertEqual(square.opaqueRows(atX: 22), 40)
        XCTAssertEqual(square.opaqueColumns(atY: 22), 40)
        assertPixel(square.rgba(4, 22), rgba(light.controlNeutral))

        // round는 원이므로 보이는 영역의 모서리가 비어 있다.
        let round = bitmap(CanonIconButton(Image(systemName: "xmark"), accessibilityLabel: "Close", variant: .primary, shape: .round) {})
        XCTAssertEqual(round.rgba(5, 5)[3], 0)
        assertPixel(round.rgba(22, 4), rgba(light.controlAccent))
        XCTAssertNotEqual(square.rgba(5, 5)[3], 0)
    }

    func testHeightGrowsWithDynamicType() {
        let large = bitmap(CanonButton("Save") {})
        let huge = bitmap(CanonButton("Save") {}, dynamicTypeSize: .accessibility3)
        XCTAssertGreaterThan(huge.height, large.height)
        XCTAssertGreaterThan(huge.opaqueRows(atX: 3), 48)
    }

    func testThemeShapeChangesTheCornerRadius() {
        let sharp = bitmap(CanonButton("Save", size: .md) {}.canonTheme(shape: .sharp))
        let soft = bitmap(CanonButton("Save", size: .md) {}.canonTheme(shape: .soft))
        // md의 보이는 영역은 y = 2에서 시작한다. 그 아래 4pt 지점의 왼쪽 끝은 sharp(4pt)에서 채워지고 soft(10pt)에서 비어 있다.
        XCTAssertNotEqual(sharp.rgba(0, 6)[3], 0)
        XCTAssertEqual(soft.rgba(0, 6)[3], 0)
    }

    func testPendingRendersWithoutTheLabel() {
        let idle = bitmap(CanonButton("Save changes", variant: .primary, size: .md) {})
        let pending = bitmap(CanonButton("Save changes", variant: .primary, size: .md, pending: true) {})
        XCTAssertEqual(idle.width, pending.width, "pending keeps the width")
        // label 첫 글자 근처는 pending에서 채움 색만 남는다.
        let x = Int(CanonSpacing.spacing150) + 3
        let row = (0..<pending.height).map { pending.rgba(x, $0) }.filter { $0[3] > 0 }
        for pixel in row { assertPixel(pixel, rgba(light.controlAccent)) }
    }

    // MARK: debug assertion 조건

    func testProblemsDescribeTheDebugAssertions() {
        XCTAssertEqual(canonButtonProblems(label: "Save", accessibilityLabel: nil, pending: false, pendingLabel: ""), [])
        XCTAssertEqual(canonButtonProblems(label: " ", accessibilityLabel: nil, pending: false, pendingLabel: "Loading").count, 1)
        XCTAssertEqual(canonButtonProblems(label: nil, accessibilityLabel: "", pending: false, pendingLabel: "Loading").count, 1)
        XCTAssertEqual(canonButtonProblems(label: "Save", accessibilityLabel: nil, pending: true, pendingLabel: "  ").count, 1)
    }
}
