import CanonTokens
import SwiftUI

/// 보이는 텍스트 label과 함께 독립된 예/아니요 선택 하나를 기록하는 checkbox다.
///
/// ### 언제 쓰나
/// - 약관 동의처럼 독립된 결정 하나다.
/// - 여러 항목을 선택할 수 있는 목록의 각 항목이다.
/// - 자식 일부만 선택된 "select all" 부모다(`indeterminate`).
///
/// ### 쓰지 않는 경우
/// - 선택지 하나만 고를 수 있다: `CanonRadioGroup`을 쓴다(Canon에 아직 없다).
/// - 설정이 즉시 적용된다: ``CanonSwitch``를 쓴다.
/// - 액션을 실행하거나 이동한다: ``CanonButton``을 쓴다.
///
/// ### 제약
/// - `checked`는 `Binding`이다. Canon에는 초기값만 받는 형태가 없다.
/// - `label`은 비어 있으면 안 된다(debug assertion).
/// - `validation`이 invalid이면 오류 메시지는 비어 있으면 안 된다(debug assertion).
/// - `indeterminate`는 세 번째 값이 아니라 표시 상태다. 탭하면 `!checked`를 쓴다. 그다음 `indeterminate`를 해제하고 자식을 갱신한다.
/// - 사용할 수 없게 하려면 `.disabled(true)`를 적용한다. 모바일 Checkbox에는 read-only 모드가 없다.
///
/// ### 접근성
/// - accessibility value가 checked, unchecked, mixed 중 하나인 버튼으로 노출된다(iOS 16에는 toggle trait가 없다).
/// - `required`이면 accessibility value 끝에 "Required"를 덧붙인다. 화면에는 필수 표시가 없다.
/// - `description`과 오류 메시지는 label 다음에 읽힌다.
/// - 터치 영역은 control과 label 행이고 높이는 최소 44pt다. description과 오류 메시지를 눌러도 선택은 바뀌지 않는다.
///
/// ### 예시
/// ```swift
/// CanonCheckbox("Accept the terms", checked: $accepted, required: true)
/// ```
public struct CanonCheckbox: View {
    let label: String
    @Binding var checked: Bool
    let indeterminate: Bool
    let description: String?
    let required: Bool
    let validation: CanonValidation

    /// checkbox를 만든다.
    ///
    /// - Parameters:
    ///   - label: 보이는 label이다. 텍스트만 쓰며 비어 있으면 안 된다.
    ///   - checked: 현재 선택과 그 변경 통로다.
    ///   - indeterminate: 자식 항목 일부만 선택되었을 때 `true`다. 기본값은 `false`다.
    ///   - description: 선택의 결과나 조건을 설명하는 텍스트다.
    ///   - required: 계속하기 전에 form이 이 항목의 선택을 요구할 때 `true`다. 보조 기술에 필수임을 알린다. Canon은 검증하지 않는다.
    ///   - validation: 검증 결과다. 기본값은 ``CanonValidation/valid``다.
    public init(
        _ label: String,
        checked: Binding<Bool>,
        indeterminate: Bool = false,
        description: String? = nil,
        required: Bool = false,
        validation: CanonValidation = .valid
    ) {
        let problems = canonToggleProblems(component: "CanonCheckbox", label: label, validation: validation)
        assert(problems.isEmpty, problems.joined(separator: "; "))
        self.label = label
        self._checked = checked
        self.indeterminate = indeterminate
        self.description = description
        self.required = required
        self.validation = validation
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: CanonSpacing.spacing050) {
            // 터치 영역은 React와 같이 control과 label 행이다. description과 오류 문구를 눌러도 선택은 바뀌지 않는다.
            Button {
                checked.toggle()
            } label: {
                CanonCheckboxRow(label: label, selected: checked || indeterminate, indeterminate: indeterminate,
                                 invalid: validation != .valid)
            }
            .buttonStyle(CanonPressedStyle())
            .accessibilityLabel(Text(label))
            .accessibilityValue(Text(canonCheckboxAccessibilityValue(checked: checked, indeterminate: indeterminate, required: required)))
            .accessibilityHint(Text(canonAccessibilityHint(description: description, validation: validation) ?? ""))
            if let description {
                CanonSupportingText(text: description, role: .description)
            }
            if case .invalid(let errorMessage) = validation {
                CanonSupportingText(text: errorMessage, role: .error)
            }
        }
    }
}

/// control과 label 행이다. 높이는 최소 44pt다.
struct CanonCheckboxRow: View {
    let label: String
    let selected: Bool
    let indeterminate: Bool
    let invalid: Bool

    @Environment(\.canonTheme) private var theme
    @Environment(\.colorScheme) private var colorScheme
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize
    @Environment(\.canonIsPressed) private var isPressed

    var body: some View {
        let colors = theme.colors(colorScheme)
        let palette = CanonCheckboxPalette(colors: colors, selected: selected, pressed: isPressed, invalid: invalid, disabled: !isEnabled)
        let style = CanonToggleMetrics.labelStyle
        let size = canonScaledValue(CanonToggleMetrics.controlSize, relativeTo: style, dynamicTypeSize: dynamicTypeSize)
        let iconSize = canonScaledValue(CanonToggleMetrics.iconSize, relativeTo: style, dynamicTypeSize: dynamicTypeSize)
        let shape = RoundedRectangle(cornerRadius: theme.radius.radiusSm)

        HStack(alignment: .top, spacing: CanonSpacing.spacing100) {
                ZStack {
                    shape.fill(palette.background)
                    shape.strokeBorder(palette.border, lineWidth: CanonBorder.widthDefault)
                    if selected {
                        CanonPhosphorShape(icon: indeterminate ? .minus : .check)
                            .fill(palette.icon)
                            .frame(width: iconSize, height: iconSize)
                    }
                }
                .frame(width: size, height: size)
                .accessibilityHidden(true)
                Text(label)
                    .canonTextStyle(style)
                    .foregroundColor(palette.label)
                    .multilineTextAlignment(.leading)
        }
        .frame(minHeight: canonMinimumTouchTarget)
        .contentShape(Rectangle())
    }
}
