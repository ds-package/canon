import CanonTokens
import SwiftUI

/// 보조 기술에 필수 항목임을 알리는 Canon 고정 문구다. React와 같은 영어 기본값이고 지역화 방식은 미정이다.
let canonRequiredPhrase = "Required"

/// Checkbox control 한 상태의 색이다. 고르는 규칙은 React `styles.css`의 Checkbox와 같다.
struct CanonCheckboxPalette: Equatable {
    let background: Color
    let border: Color
    let icon: Color
    let label: Color

    /// - Parameters:
    ///   - selected: `checked`이거나 `indeterminate`이면 `true`다.
    init(colors: CanonColors, selected: Bool, pressed: Bool, invalid: Bool, disabled: Bool) {
        if disabled {
            background = colors.controlDisabled
            border = colors.borderDisabled
            icon = colors.iconDisabled
            label = colors.textDisabled
            return
        }
        label = colors.textDefault
        icon = colors.textInverse
        if selected {
            let fill = pressed ? colors.controlSelectedPressed : colors.controlSelected
            background = fill
            // React에서 invalid 테두리는 선택 테두리를 덮고, 눌린 선택 테두리는 invalid를 덮는다.
            border = invalid && !pressed ? colors.statusNegativeDefault : fill
        } else {
            background = colors.surfaceDefault
            border = invalid ? colors.statusNegativeDefault : colors.borderDefault
        }
    }
}

/// Switch 한 상태의 색이다. 고르는 규칙은 React `styles.css`의 Switch와 같다.
struct CanonSwitchPalette: Equatable {
    let track: Color
    let thumb: Color
    let label: Color

    init(colors: CanonColors, on: Bool, pressed: Bool, disabled: Bool) {
        thumb = on ? colors.textInverse : colors.surfaceDefault
        label = disabled ? colors.textDisabled : colors.textDefault
        if disabled {
            track = colors.controlDisabled
        } else if on {
            track = pressed ? colors.controlSelectedPressed : colors.controlSelected
        } else {
            track = colors.controlNeutral
        }
    }
}

/// Checkbox의 accessibility value다. checked, unchecked, mixed 중 하나이고 필수이면 고정 문구를 덧붙인다.
func canonCheckboxAccessibilityValue(checked: Bool, indeterminate: Bool, required: Bool) -> String {
    let state = indeterminate ? "mixed" : (checked ? "checked" : "unchecked")
    return required ? "\(state), \(canonRequiredPhrase)" : state
}

/// description과 오류 메시지를 label 다음에 읽도록 잇는다. 둘 다 없으면 `nil`이다.
func canonAccessibilityHint(description: String?, validation: CanonValidation) -> String? {
    var parts: [String] = []
    if let description, !description.isEmpty { parts.append(description) }
    if case .invalid(let errorMessage) = validation { parts.append(errorMessage) }
    return parts.isEmpty ? nil : parts.joined(separator: ". ")
}

/// debug assertion으로 검사하는 조건이다. 실패한 조건의 설명을 돌려준다.
func canonToggleProblems(component: String, label: String, validation: CanonValidation) -> [String] {
    var problems: [String] = []
    if label.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty { problems.append("\(component) requires a non-empty label") }
    if case .invalid(let errorMessage) = validation, errorMessage.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
        problems.append("\(component) requires a non-empty errorMessage when invalid")
    }
    return problems
}

/// label·description·오류 문구의 글자 스타일과 control 크기다. 값은 React `styles.css`와 같은 토큰이다.
enum CanonToggleMetrics {
    static let labelStyle = CanonTypography.label14
    static let supportingStyle = CanonTypography.body14
    /// Checkbox control 한 변과 Switch 높이다.
    static let controlSize = CanonSpacing.spacing250
    static let iconSize = CanonIcon.size14
    static let switchWidth = CanonSpacing.spacing200 + CanonSpacing.spacing250
    static let thumbSize = CanonSpacing.spacing200
    static let thumbInset = CanonSpacing.spacing025
}

/// control 행 아래의 description과 오류 문구다. 터치 영역 밖이고, 보조 기술에는 control의 hint로 전달하므로 여기서는 숨긴다.
struct CanonSupportingText: View {
    enum Role { case description, error }

    let text: String
    let role: Role

    @Environment(\.canonTheme) private var theme
    @Environment(\.colorScheme) private var colorScheme

    var body: some View {
        let colors = theme.colors(colorScheme)
        Text(text)
            .canonTextStyle(CanonToggleMetrics.supportingStyle)
            .foregroundColor(role == .description ? colors.textHelper : colors.statusNegativeEmphasis)
            .frame(maxWidth: .infinity, alignment: .leading)
            .accessibilityHidden(true)
    }
}

/// 눌림 상태를 label에 environment로 전달하는 button style이다. 모양은 label이 그린다.
struct CanonPressedStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label.environment(\.canonIsPressed, configuration.isPressed)
    }
}

private struct CanonIsPressedKey: EnvironmentKey {
    static let defaultValue = false
}

extension EnvironmentValues {
    var canonIsPressed: Bool {
        get { self[CanonIsPressedKey.self] }
        set { self[CanonIsPressedKey.self] = newValue }
    }
}
