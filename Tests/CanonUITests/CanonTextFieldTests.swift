import SwiftUI
import UIKit
import XCTest
@testable import CanonTokens
@testable import CanonUI

/// 호출자가 Canon field에 붙이는 native modifier와 focus 상태다.
private struct FocusHost: View {
    @FocusState var focused: Bool
    @State var text = ""
    let focusOnAppear: Bool

    var body: some View {
        CanonTextField("Email", text: $text, type: .email)
            .textContentType(.emailAddress)
            .submitLabel(.go)
            .focused($focused)
            .onAppear { if focusOnAppear { DispatchQueue.main.async { focused = true } } }
    }
}

@MainActor
final class CanonTextFieldTests: XCTestCase {
    private let light = CanonTheme().light

    /// ImageRenderer는 UIKit 입력 자리를 노란 대체 색으로 그린다. 그래서 배경과 테두리는 입력 바깥의 가로 여백(12pt)에서 읽는다.
    private func snapshot(_ view: some View) -> TestBitmap {
        let renderer = ImageRenderer(content: view.frame(width: 240).environment(\.colorScheme, .light))
        renderer.scale = 1
        return TestBitmap(renderer.uiImage!)
    }

    private func host(_ view: some View) -> (UIWindow, UIView) {
        let controller = UIHostingController(rootView: view)
        let window = UIWindow(frame: CGRect(x: 0, y: 0, width: 320, height: 400))
        window.rootViewController = controller
        window.makeKeyAndVisible()
        controller.view.layoutIfNeeded()
        return (window, controller.view)
    }

    private func textFields(in view: UIView) -> [UITextField] {
        ((view as? UITextField).map { [$0] } ?? []) + view.subviews.flatMap { textFields(in: $0) }
    }

    private func spinRunLoop(until condition: () -> Bool) {
        let deadline = Date().addingTimeInterval(3)
        while !condition() && Date() < deadline { RunLoop.main.run(until: Date().addingTimeInterval(0.05)) }
    }

    // MARK: 색과 특성

    func testPaletteFollowsTheReactStyles() {
        let idle = CanonFieldPalette(colors: light, focused: false, invalid: false, disabled: false, readOnly: false)
        XCTAssertEqual(idle.background, light.surfaceDefault)
        XCTAssertEqual(idle.border, light.borderDefault)
        XCTAssertEqual(idle.text, light.textDefault)
        XCTAssertEqual(idle.placeholder, light.textPlaceholder)
        XCTAssertFalse(idle.showsFocusOutline)
        let focused = CanonFieldPalette(colors: light, focused: true, invalid: false, disabled: false, readOnly: false)
        XCTAssertEqual(focused.border, light.borderFocus)
        XCTAssertTrue(focused.showsFocusOutline)
        XCTAssertEqual(CanonFieldPalette(colors: light, focused: true, invalid: true, disabled: false, readOnly: false).border, light.statusNegativeDefault)
        XCTAssertEqual(CanonFieldPalette(colors: light, focused: false, invalid: false, disabled: false, readOnly: true).background, light.surfaceTinted)
        let disabled = CanonFieldPalette(colors: light, focused: true, invalid: true, disabled: true, readOnly: false)
        XCTAssertEqual(disabled.background, light.controlDisabled)
        XCTAssertEqual(disabled.border, light.borderDisabled)
        XCTAssertEqual(disabled.placeholder, light.textDisabled)
        XCTAssertFalse(disabled.showsFocusOutline)
    }

    func testTypeDecidesTheInputTraits() {
        XCTAssertEqual(CanonTextFieldTraits(.text).keyboard, .default)
        XCTAssertNil(CanonTextFieldTraits(.text).autocorrectionDisabled)
        XCTAssertEqual(CanonTextFieldTraits(.search).keyboard, .webSearch)
        XCTAssertEqual(CanonTextFieldTraits(.email).keyboard, .emailAddress)
        XCTAssertEqual(CanonTextFieldTraits(.email).autocorrectionDisabled, true)
        XCTAssertTrue(CanonTextFieldTraits(.email).autocapitalizationDisabled)
        XCTAssertEqual(CanonTextFieldTraits(.password).autocorrectionDisabled, true)
        XCTAssertEqual(CanonTextFieldTraits(.url).keyboard, .URL)
        XCTAssertTrue(CanonTextFieldTraits(.url).autocapitalizationDisabled)
        XCTAssertEqual(CanonTextFieldTraits(.tel).keyboard, .phonePad)
        XCTAssertEqual(canonFieldAccessibilityLabel(label: "Email", required: true), "Email, Required")
        XCTAssertEqual(canonFieldAccessibilityLabel(label: "Email", required: false), "Email")
    }

    // MARK: 렌더링

    /// 입력 상자는 아래쪽 44pt 터치 영역의 가운데에 있는 40pt 상자다.
    private func boxTop(_ image: TestBitmap) -> Int { image.height - 44 + 2 }

    func testFieldRendersTheStates() {
        let idle = snapshot(CanonTextField("Email", text: .constant("")))
        let boxTop = boxTop(idle)
        XCTAssertEqual(idle.height, 20 + 4 + 44, accuracy: 1)
        assertPixel(idle.rgba(4, boxTop + 20), rgba(light.surfaceDefault))
        assertPixel(idle.rgba(0, boxTop + 20), rgba(light.borderDefault))

        let readOnly = snapshot(CanonTextField("Email", text: .constant("a@b.c"), readOnly: true))
        assertPixel(readOnly.rgba(200, boxTop + 20), rgba(light.surfaceTinted))
        let disabled = snapshot(CanonTextField("Email", text: .constant("")).disabled(true))
        assertPixel(disabled.rgba(4, boxTop + 20), rgba(light.controlDisabled))
        let invalid = snapshot(CanonTextField("Email", text: .constant(""), validation: .invalid(errorMessage: "Enter your email.")))
        XCTAssertGreaterThan(invalid.height, idle.height)
        assertPixel(invalid.rgba(0, boxTop + 20), rgba(light.statusNegativeDefault))
    }

    func testPlaceholderUsesThePlaceholderColor() {
        let (window, view) = host(CanonTextField("Email", text: .constant(""), placeholder: "name@example.com"))
        defer { window.isHidden = true }
        let placeholder = textFields(in: view).first?.attributedPlaceholder
        XCTAssertEqual(placeholder?.string, "name@example.com")
        let color = placeholder?.attribute(.foregroundColor, at: 0, effectiveRange: nil) as? UIColor
        XCTAssertNotNil(color)
        if let color { assertPixel(rgba(Color(color)), rgba(light.textPlaceholder)) }
    }

    // MARK: native modifier와 focus 전달

    func testNativeModifiersReachTheInnerTextField() {
        let (window, view) = host(FocusHost(focusOnAppear: false))
        defer { window.isHidden = true }
        let field = textFields(in: view).first
        XCTAssertNotNil(field)
        XCTAssertEqual(field?.textContentType, .emailAddress)
        XCTAssertEqual(field?.returnKeyType, .go)
        XCTAssertEqual(field?.keyboardType, .emailAddress)
        XCTAssertEqual(field?.autocorrectionType, .no)
        XCTAssertEqual(field?.autocapitalizationType, UITextAutocapitalizationType.none)
    }

    func testFocusedModifierMovesFocusIntoTheField() {
        let (window, view) = host(FocusHost(focusOnAppear: true))
        defer { window.isHidden = true }
        spinRunLoop { textFields(in: view).first?.isFirstResponder == true }
        XCTAssertEqual(textFields(in: view).first?.isFirstResponder, true)
    }

}
