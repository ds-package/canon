import CanonTokens
import SwiftUI
import UIKit

/// 한 줄 텍스트를 위한 form field다.
///
/// ### 언제 쓰나
/// - 이름, 이메일 주소, 검색어, 그 밖의 한 줄 텍스트다.
///
/// ### 쓰지 않는 경우
/// - 여러 줄이다: `CanonTextArea`를 쓴다(Canon에 아직 없다).
/// - 계산하거나 범위를 두거나 단계로 바꾸는 숫자다: `CanonNumberField`를 쓴다(Canon에 아직 없다). 전화번호 같은 식별자는 `type: .tel`로 TextField에 둔다.
/// - 고정 목록에서 고른다: `CanonSelect`를 쓴다(Canon에 아직 없다).
/// - prefix, suffix, 지우기 버튼, 비밀번호 보기: 지원하지 않는다. 이를 더하려고 field를 감싸지 않는다.
///
/// ### 제약
/// - `text`는 `Binding`이다. Canon에는 초기값만 받는 형태가 없다.
/// - `readOnly`는 값을 보여 주고 사용자가 선택할 수 있게 하지만 편집은 막는다. binding에 값을 쓰지 않는다.
/// - field를 사용할 수 없게 하려면 `.disabled(true)`를 적용한다.
/// - `type`이 keyboard, 자동 수정, 대문자화, 보안 입력을 정한다. email, password, url은 자동 수정을, email, url은 대문자화를 끈다.
/// - focus는 field에 `.focused(_:equals:)`를 붙여 옮긴다. `.textContentType(_:)`, `.submitLabel(_:)`, `.onSubmit(_:)`도 field에 붙인다.
/// - `label`은 비어 있으면 안 된다(debug assertion).
/// - `validation`이 invalid이면 오류 메시지는 비어 있으면 안 된다(debug assertion).
///
/// ### 접근성
/// - 보이는 label이 field의 이름이다. `placeholder`는 label을 대신하지 않는다.
/// - `required`이면 이름 끝에 "Required"를 덧붙인다("Email, Required"). 화면에는 필수 표시가 없다.
/// - `description`과 오류 메시지는 값 다음에 읽힌다.
/// - label을 탭해도 field에 focus가 간다. 입력 상자의 터치 영역은 최소 44pt 높이다.
///
/// ### 예시
/// ```swift
/// CanonTextField("Email", text: $email, type: .email)
/// ```
public struct CanonTextField: View {
    let label: String
    @Binding var text: String
    let type: CanonTextFieldType
    let placeholder: String?
    let description: String?
    let size: CanonFieldSize
    let required: Bool
    let readOnly: Bool
    let validation: CanonValidation

    @FocusState private var isFocused: Bool
    @Environment(\.canonTheme) private var theme
    @Environment(\.colorScheme) private var colorScheme
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize

    /// 한 줄 텍스트 field를 만든다.
    ///
    /// - Parameters:
    ///   - label: 보이는 field label이다. 비어 있으면 안 된다.
    ///   - text: 현재 텍스트와 그 변경 통로다.
    ///   - type: 텍스트의 종류다. 기본값은 ``CanonTextFieldType/text``다.
    ///   - placeholder: 비어 있는 동안 보이는 예시 텍스트다. label이나 안내문이 아니다.
    ///   - description: 입력 조건을 설명하는 텍스트다.
    ///   - size: 밀도다. 기본값은 ``CanonFieldSize/md``다.
    ///   - required: form이 값을 요구할 때 `true`다. 보조 기술에 필수임을 알린다. 화면에는 표시가 없다. Canon은 검증하지 않는다.
    ///   - readOnly: 편집을 막고 값만 보여 주려면 `true`다. 기본값은 `false`다.
    ///   - validation: 검증 결과다. 기본값은 ``CanonValidation/valid``다.
    public init(
        _ label: String,
        text: Binding<String>,
        type: CanonTextFieldType = .text,
        placeholder: String? = nil,
        description: String? = nil,
        size: CanonFieldSize = .md,
        required: Bool = false,
        readOnly: Bool = false,
        validation: CanonValidation = .valid
    ) {
        let problems = canonToggleProblems(component: "CanonTextField", label: label, validation: validation)
        assert(problems.isEmpty, problems.joined(separator: "; "))
        self.label = label
        self._text = text
        self.type = type
        self.placeholder = placeholder
        self.description = description
        self.size = size
        self.required = required
        self.readOnly = readOnly
        self.validation = validation
    }

    public var body: some View {
        let colors = theme.colors(colorScheme)
        let metrics = CanonFieldMetrics(size)
        let height = canonScaledValue(metrics.height, relativeTo: metrics.textStyle, dynamicTypeSize: dynamicTypeSize)
        let palette = CanonFieldPalette(colors: colors, focused: isFocused && !readOnly, invalid: validation != .valid,
                                        disabled: !isEnabled, readOnly: readOnly)
        let shape = RoundedRectangle(cornerRadius: metrics.cornerRadius(theme.radius))

        VStack(alignment: .leading, spacing: CanonSpacing.spacing050) {
            Text(label)
                .canonTextStyle(CanonFieldMetrics.labelStyle)
                .foregroundColor(colors.textDefault)
                .accessibilityHidden(true)
                .onTapGesture { if !readOnly { isFocused = true } }

            input(palette: palette, textStyle: metrics.textStyle)
                .padding(.horizontal, metrics.horizontalPadding)
                .frame(maxWidth: .infinity, minHeight: height, alignment: .leading)
                .background(shape.fill(palette.background))
                .overlay(shape.strokeBorder(palette.border, lineWidth: CanonBorder.widthDefault))
                .overlay {
                    // React의 focus outline과 같이 2pt 바깥 간격에 focus 두께로 그린다.
                    if palette.showsFocusOutline {
                        let gap = 2 + CanonBorder.widthFocus / 2
                        RoundedRectangle(cornerRadius: metrics.cornerRadius(theme.radius) + gap)
                            .stroke(colors.borderFocus, lineWidth: CanonBorder.widthFocus)
                            .padding(-gap)
                    }
                }
                .frame(minHeight: canonMinimumTouchTarget)
                .contentShape(Rectangle())
                .onTapGesture { if !readOnly { isFocused = true } }

            if let description {
                CanonSupportingText(text: description, role: .description)
            }
            if case .invalid(let errorMessage) = validation {
                CanonSupportingText(text: errorMessage, role: .error)
            }
        }
    }

    @ViewBuilder
    private func input(palette: CanonFieldPalette, textStyle: CanonTextStyle) -> some View {
        let name = canonFieldAccessibilityLabel(label: label, required: required)
        let hint = canonAccessibilityHint(description: description, validation: validation) ?? ""
        if readOnly {
            Text(text)
                .canonTextStyle(textStyle)
                .foregroundColor(palette.text)
                .textSelection(.enabled)
                .accessibilityElement(children: .ignore)
                .accessibilityLabel(Text(name))
                .accessibilityValue(Text(text))
                .accessibilityHint(Text(hint))
        } else {
            editor(placeholderColor: palette.placeholder, textStyle: textStyle)
                .canonTextStyle(textStyle)
                .foregroundColor(palette.text)
                .tint(theme.colors(colorScheme).textDefault)
                .canonTextFieldTraits(type)
                .focused($isFocused)
                .accessibilityLabel(Text(name))
                .accessibilityHint(Text(hint))
        }
    }

    /// placeholder는 native prompt로 두어 보조 기술도 읽게 하고, 색만 Canon 토큰으로 바꾼다.
    @ViewBuilder
    private func editor(placeholderColor: Color, textStyle: CanonTextStyle) -> some View {
        let prompt = placeholder.map { Text($0).foregroundColor(placeholderColor) }
        if type == .password {
            SecureField("", text: $text, prompt: prompt)
        } else {
            TextField("", text: $text, prompt: prompt)
        }
    }
}

/// field 한 상태의 색이다. 고르는 규칙은 React `styles.css`의 TextField와 같다.
struct CanonFieldPalette: Equatable {
    let background: Color
    let border: Color
    let text: Color
    let placeholder: Color
    let showsFocusOutline: Bool

    init(colors: CanonColors, focused: Bool, invalid: Bool, disabled: Bool, readOnly: Bool) {
        if disabled {
            background = colors.controlDisabled
            border = colors.borderDisabled
            text = colors.textDisabled
            placeholder = colors.textDisabled
            showsFocusOutline = false
            return
        }
        background = readOnly ? colors.surfaceTinted : colors.surfaceDefault
        text = colors.textDefault
        placeholder = colors.textPlaceholder
        // React에서 invalid 테두리는 focus 테두리보다 뒤에 선언되어 focus 중에도 남는다.
        border = invalid ? colors.statusNegativeDefault : (focused ? colors.borderFocus : colors.borderDefault)
        showsFocusOutline = focused
    }
}

/// size별 치수다. 값은 React `styles.css`의 TextField size와 같은 토큰이다.
struct CanonFieldMetrics: Equatable {
    static let labelStyle = CanonTypography.label14Semibold

    let size: CanonFieldSize
    let height: CGFloat
    let horizontalPadding: CGFloat
    let textStyle: CanonTextStyle

    init(_ size: CanonFieldSize) {
        self.size = size
        switch size {
        case .sm:
            height = CanonControl.heightSm
            horizontalPadding = CanonSpacing.spacing100
            textStyle = CanonTypography.label13
        case .md:
            height = CanonControl.heightMd
            horizontalPadding = CanonSpacing.spacing150
            textStyle = CanonTypography.label14
        case .lg:
            height = CanonControl.heightLg
            horizontalPadding = CanonSpacing.spacing200
            textStyle = CanonTypography.label16
        }
    }

    func cornerRadius(_ radius: CanonRadius) -> CGFloat {
        switch size {
        case .sm: radius.radiusMd
        case .md: radius.radiusLg
        case .lg: radius.radius2xl
        }
    }
}

/// field의 접근성 이름이다. 필수이면 이름 끝에 고정 문구를 덧붙인다.
func canonFieldAccessibilityLabel(label: String, required: Bool) -> String {
    required ? "\(label), \(canonRequiredPhrase)" : label
}

/// `type`이 정하는 키보드와 입력 특성이다(docs/decisions/mobile-components.md의 TextField 절).
struct CanonTextFieldTraits: Equatable {
    let keyboard: UIKeyboardType
    /// `nil`이면 플랫폼 기본값을 둔다.
    let autocorrectionDisabled: Bool?
    let autocapitalizationDisabled: Bool

    init(_ type: CanonTextFieldType) {
        switch type {
        case .text: self.init(keyboard: .default, autocorrectionDisabled: nil, autocapitalizationDisabled: false)
        case .search: self.init(keyboard: .webSearch, autocorrectionDisabled: nil, autocapitalizationDisabled: false)
        case .email: self.init(keyboard: .emailAddress, autocorrectionDisabled: true, autocapitalizationDisabled: true)
        case .password: self.init(keyboard: .default, autocorrectionDisabled: true, autocapitalizationDisabled: false)
        case .url: self.init(keyboard: .URL, autocorrectionDisabled: true, autocapitalizationDisabled: true)
        case .tel: self.init(keyboard: .phonePad, autocorrectionDisabled: nil, autocapitalizationDisabled: false)
        }
    }

    private init(keyboard: UIKeyboardType, autocorrectionDisabled: Bool?, autocapitalizationDisabled: Bool) {
        self.keyboard = keyboard
        self.autocorrectionDisabled = autocorrectionDisabled
        self.autocapitalizationDisabled = autocapitalizationDisabled
    }
}

private extension View {
    @ViewBuilder
    func canonTextFieldTraits(_ type: CanonTextFieldType) -> some View {
        let traits = CanonTextFieldTraits(type)
        let typed = keyboardType(traits.keyboard)
        let corrected = Group {
            if let disabled = traits.autocorrectionDisabled { typed.autocorrectionDisabled(disabled) } else { typed }
        }
        if traits.autocapitalizationDisabled {
            corrected.textInputAutocapitalization(.never)
        } else {
            corrected
        }
    }
}
