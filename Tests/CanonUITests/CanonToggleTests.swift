import Darwin
import SwiftUI
import UIKit
import XCTest
@testable import CanonTokens
@testable import CanonUI

@MainActor
final class CanonToggleTests: XCTestCase {
    private let light = CanonTheme().light

    /// CI simulator는 앱 접근성이 꺼진 채로 떠서 SwiftUI가 접근성 요소를 만들지 않는다.
    /// 접근성 자동화를 켜서 VoiceOver가 읽는 트리를 시험에서도 받는다(AccessibilitySnapshot과 같은 방식).
    override class func setUp() {
        super.setUp()
        guard let handle = dlopen("/usr/lib/libAccessibility.dylib", RTLD_NOW),
              let symbol = dlsym(handle, "_AXSSetAutomationEnabled") else { return }
        typealias SetEnabled = @convention(c) (Int32) -> Void
        unsafeBitCast(symbol, to: SetEnabled.self)(1)
    }

    private func bitmap(_ view: some View, dynamicTypeSize: DynamicTypeSize = .large) -> TestBitmap {
        let renderer = ImageRenderer(content: view.environment(\.colorScheme, .light).environment(\.dynamicTypeSize, dynamicTypeSize))
        renderer.scale = 1
        return TestBitmap(renderer.uiImage!)
    }

    private func assertPalette(_ palette: CanonCheckboxPalette, _ background: Color, _ border: Color, _ icon: Color, _ label: Color,
                               line: UInt = #line) {
        XCTAssertEqual(palette.background, background, line: line)
        XCTAssertEqual(palette.border, border, line: line)
        XCTAssertEqual(palette.icon, icon, line: line)
        XCTAssertEqual(palette.label, label, line: line)
    }

    // MARK: 색(React `styles.css`의 Checkbox, Switch)

    func testCheckboxPaletteFollowsTheReactStyles() {
        let off = CanonCheckboxPalette(colors: light, selected: false, pressed: false, invalid: false, disabled: false)
        assertPalette(off, light.surfaceDefault, light.borderDefault, light.textInverse, light.textDefault)
        let on = CanonCheckboxPalette(colors: light, selected: true, pressed: false, invalid: false, disabled: false)
        assertPalette(on, light.controlSelected, light.controlSelected, light.textInverse, light.textDefault)
        let pressed = CanonCheckboxPalette(colors: light, selected: true, pressed: true, invalid: true, disabled: false)
        XCTAssertEqual(pressed.background, light.controlSelectedPressed)
        XCTAssertEqual(pressed.border, light.controlSelectedPressed)
        XCTAssertEqual(CanonCheckboxPalette(colors: light, selected: true, pressed: false, invalid: true, disabled: false).border, light.statusNegativeDefault)
        XCTAssertEqual(CanonCheckboxPalette(colors: light, selected: false, pressed: true, invalid: false, disabled: false).background, light.surfaceDefault)
        let disabled = CanonCheckboxPalette(colors: light, selected: true, pressed: false, invalid: true, disabled: true)
        assertPalette(disabled, light.controlDisabled, light.borderDisabled, light.iconDisabled, light.textDisabled)
    }

    func testSwitchPaletteFollowsTheReactStyles() {
        XCTAssertEqual(CanonSwitchPalette(colors: light, on: false, pressed: false, disabled: false).track, light.controlNeutral)
        XCTAssertEqual(CanonSwitchPalette(colors: light, on: false, pressed: false, disabled: false).thumb, light.surfaceDefault)
        XCTAssertEqual(CanonSwitchPalette(colors: light, on: true, pressed: false, disabled: false).track, light.controlSelected)
        XCTAssertEqual(CanonSwitchPalette(colors: light, on: true, pressed: false, disabled: false).thumb, light.textInverse)
        XCTAssertEqual(CanonSwitchPalette(colors: light, on: true, pressed: true, disabled: false).track, light.controlSelectedPressed)
        let disabled = CanonSwitchPalette(colors: light, on: true, pressed: false, disabled: true)
        XCTAssertEqual(disabled.track, light.controlDisabled)
        XCTAssertEqual(disabled.label, light.textDisabled)
    }

    // MARK: 접근성 문구

    func testAccessibilityValueAndHint() {
        XCTAssertEqual(canonCheckboxAccessibilityValue(checked: true, indeterminate: false, required: false), "checked")
        XCTAssertEqual(canonCheckboxAccessibilityValue(checked: false, indeterminate: false, required: true), "unchecked, Required")
        XCTAssertEqual(canonCheckboxAccessibilityValue(checked: true, indeterminate: true, required: false), "mixed")
        XCTAssertNil(canonAccessibilityHint(description: nil, validation: .valid))
        XCTAssertEqual(canonAccessibilityHint(description: "Needed to continue", validation: .invalid(errorMessage: "Accept the terms.")),
                       "Needed to continue. Accept the terms.")
        XCTAssertEqual(canonToggleProblems(component: "CanonCheckbox", label: "Terms", validation: .valid), [])
        XCTAssertEqual(canonToggleProblems(component: "CanonCheckbox", label: " ", validation: .invalid(errorMessage: "")).count, 2)
    }

    // MARK: Phosphor path

    func testPhosphorPathsKeepTheSourceGeometry() {
        // 원본 path의 극값: check는 x 25.51~236 부근, minus는 x 28~228, y 116~140이다.
        let minus = CanonSVGPath.parse(CanonPhosphorIcon.minus.pathData).boundingRect
        XCTAssertEqual(minus.minX, 28, accuracy: 0.5)
        XCTAssertEqual(minus.maxX, 228, accuracy: 0.5)
        XCTAssertEqual(minus.minY, 116, accuracy: 0.5)
        XCTAssertEqual(minus.maxY, 140, accuracy: 0.5)
        let check = CanonSVGPath.parse(CanonPhosphorIcon.check.pathData).boundingRect
        XCTAssertEqual(check.maxY, 211.5, accuracy: 1)
        XCTAssertGreaterThan(check.width, 200)
        XCTAssertTrue(CanonSVGPath.parse(CanonPhosphorIcon.check.pathData).contains(CGPoint(x: 96, y: 200)))
        XCTAssertFalse(CanonSVGPath.parse(CanonPhosphorIcon.check.pathData).contains(CGPoint(x: 128, y: 100)))
    }

    // MARK: 렌더링

    /// control 왼쪽 위에서 안쪽으로 들어간 점이다. 행은 44pt 터치 영역의 가운데에 있다.
    private func controlPixel(_ image: TestBitmap, x: Int, y: Int) -> [Int] {
        image.rgba(x, (image.height - 20) / 2 + y)
    }

    func testCheckboxRendersTheStates() {
        let unchecked = bitmap(CanonCheckbox("Accept the terms", checked: .constant(false)))
        XCTAssertEqual(unchecked.height, 44)
        assertPixel(controlPixel(unchecked, x: 10, y: 10), rgba(light.surfaceDefault))
        assertPixel(controlPixel(unchecked, x: 0, y: 10), rgba(light.borderDefault))

        let checked = bitmap(CanonCheckbox("Accept the terms", checked: .constant(true)))
        assertPixel(controlPixel(checked, x: 2, y: 10), rgba(light.controlSelected))
        // 체크 표시의 아래 꼭짓점(256 격자 96, 200 근처)은 아이콘 색이다.
        assertPixel(controlPixel(checked, x: 3 + 5, y: 3 + 10), rgba(light.textInverse))

        let mixed = bitmap(CanonCheckbox("Select all", checked: .constant(false), indeterminate: true))
        // 혼합 막대는 14pt 아이콘에서 약 1.3pt 두께라 가운데 두 행에 나뉘어 그려진다. 선택 색보다 밝게 섞이면 막대가 있다.
        let selectedRed = rgba(light.controlSelected)[0]
        XCTAssertTrue((8...11).contains { controlPixel(mixed, x: 10, y: $0)[0] > selectedRed + 60 })
        assertPixel(controlPixel(mixed, x: 10, y: 5), rgba(light.controlSelected))

        let invalid = bitmap(CanonCheckbox("Accept the terms", checked: .constant(false), validation: .invalid(errorMessage: "Accept to continue.")))
        XCTAssertGreaterThan(invalid.height, 44, "error message adds a line")

        let disabled = bitmap(CanonCheckbox("Accept the terms", checked: .constant(true)).disabled(true))
        assertPixel(controlPixel(disabled, x: 2, y: 10), rgba(light.controlDisabled))
    }

    func testInvalidCheckboxDrawsTheNegativeBorder() {
        let image = bitmap(CanonCheckbox("Accept", checked: .constant(false), validation: .invalid(errorMessage: "Accept to continue.")))
        // 첫 행의 control은 이미지 위쪽에서 시작한다.
        let top = (0..<image.height).first { image.rgba(10, $0)[3] > 0 }!
        assertPixel(image.rgba(0, top + 10), rgba(light.statusNegativeDefault))
    }

    func testSwitchRendersTheTrackAndThumb() {
        let off = bitmap(CanonSwitch("Notifications", checked: .constant(false)))
        XCTAssertEqual(off.height, 44)
        let mid = off.height / 2
        assertPixel(off.rgba(30, mid), rgba(light.controlNeutral))
        assertPixel(off.rgba(10, mid), rgba(light.surfaceDefault))

        let on = bitmap(CanonSwitch("Notifications", checked: .constant(true)))
        assertPixel(on.rgba(6, mid), rgba(light.controlSelected))
        assertPixel(on.rgba(26, mid), rgba(light.textInverse))
    }

    func testControlsGrowWithDynamicType() {
        // control 테두리 안쪽(흰 배경)의 폭을 가운데 행에서 잰다.
        func controlWidth(_ image: TestBitmap) -> Int {
            let row = image.height / 2
            return (1..<image.width).prefix { image.rgba($0, row)[3] > 0 && image.rgba($0, row)[0] > 250 }.count
        }
        let large = bitmap(CanonCheckbox("Accept the terms", checked: .constant(false)))
        let huge = bitmap(CanonCheckbox("Accept the terms", checked: .constant(false)), dynamicTypeSize: .accessibility3)
        XCTAssertEqual(controlWidth(large), 18, accuracy: 1)
        XCTAssertGreaterThan(controlWidth(huge), 30)
    }

    // MARK: 접근성 트리

    func testSwitchKeepsTheNativeSwitchSemantics() {
        let controller = UIHostingController(rootView: CanonSwitch("Notifications", checked: .constant(true), description: "Get alerts."))
        let window = UIWindow(frame: CGRect(x: 0, y: 0, width: 320, height: 200))
        window.rootViewController = controller
        window.makeKeyAndVisible()
        controller.view.layoutIfNeeded()
        let elements = accessibilityElements(in: controller.view)
        let element = elements.first { ($0.accessibilityLabel ?? "").contains("Notifications") }
        XCTAssertNotNil(element, "elements: \(elements.map { $0.accessibilityLabel ?? "-" })")
        XCTAssertEqual(element?.accessibilityValue, "1")
        XCTAssertEqual(element?.accessibilityHint, "Get alerts.")
    }

    func testCheckboxExposesValueAndHint() {
        let controller = UIHostingController(rootView: CanonCheckbox("Accept the terms", checked: .constant(false), required: true,
                                                                     validation: .invalid(errorMessage: "Accept to continue.")))
        let window = UIWindow(frame: CGRect(x: 0, y: 0, width: 320, height: 200))
        window.rootViewController = controller
        window.makeKeyAndVisible()
        controller.view.layoutIfNeeded()
        let elements = accessibilityElements(in: controller.view)
        XCTAssertEqual(elements.count, 1, "elements: \(elements.map { $0.accessibilityLabel ?? "-" })")
        XCTAssertEqual(elements.first?.accessibilityLabel, "Accept the terms")
        XCTAssertEqual(elements.first?.accessibilityValue, "unchecked, Required")
        XCTAssertEqual(elements.first?.accessibilityHint, "Accept to continue.")
        XCTAssertTrue(elements.first?.accessibilityTraits.contains(.button) ?? false)
    }

    func testCheckboxTouchAreaIsTheControlRow() {
        // 터치 영역은 control과 label 행이다. description과 오류 문구는 그 아래에 있고 버튼 영역 밖이다.
        let controller = UIHostingController(rootView: CanonCheckbox("Accept the terms", checked: .constant(false),
                                                                     description: "Needed to continue",
                                                                     validation: .invalid(errorMessage: "Accept to continue.")))
        let window = UIWindow(frame: CGRect(x: 0, y: 0, width: 320, height: 300))
        window.rootViewController = controller
        window.makeKeyAndVisible()
        controller.view.layoutIfNeeded()
        let fitting = controller.sizeThatFits(in: CGSize(width: 320, height: 300))
        let element = accessibilityElements(in: controller.view).first
        XCTAssertEqual(element?.accessibilityFrame.height ?? 0, 44, accuracy: 0.5)
        XCTAssertGreaterThan(fitting.height, 44 + 30)

        let row = bitmap(CanonCheckbox("Accept the terms", checked: .constant(false)))
        let full = bitmap(CanonCheckbox("Accept the terms", checked: .constant(false), description: "Needed to continue"))
        XCTAssertEqual(row.height, 44)
        XCTAssertGreaterThan(full.height, 44)
    }

    /// SwiftUI는 접근성 트리를 run loop가 돈 뒤에 채울 수 있다. 느린 CI runner에서도 같은 결과를 얻도록 요소가 보일 때까지 잠깐 기다린다.
    private func accessibilityElements(in root: NSObject) -> [NSObject] {
        let deadline = Date().addingTimeInterval(2)
        var elements = collectAccessibilityElements(in: root)
        while elements.isEmpty && Date() < deadline {
            RunLoop.current.run(until: Date().addingTimeInterval(0.05))
            elements = collectAccessibilityElements(in: root)
        }
        return elements
    }

    private func collectAccessibilityElements(in root: NSObject) -> [NSObject] {
        var result: [NSObject] = []
        func visit(_ object: NSObject) {
            if object.isAccessibilityElement { result.append(object); return }
            let children = (object.accessibilityElements as? [NSObject])
                ?? (0..<max(0, object.accessibilityElementCount())).compactMap { object.accessibilityElement(at: $0) as? NSObject }
            let subviews = (object as? UIView)?.subviews ?? []
            for child in children.isEmpty ? subviews : children { visit(child) }
        }
        visit(root)
        return result
    }
}

