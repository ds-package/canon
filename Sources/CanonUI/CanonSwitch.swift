import CanonTokens
import SwiftUI

/// 설정을 켜거나 끄고 변경을 즉시 적용하는 switch다.
///
/// ### 언제 쓰나
/// - 저장 단계 없이 바로 적용되는 설정이다.
///
/// ### 쓰지 않는 경우
/// - 동의, 필수 확인, 오류 메시지가 필요한 선택이다: ``CanonCheckbox``를 쓴다.
/// - 여러 선택지 중 하나를 고른다: `CanonRadioGroup`이나 `CanonSelect`를 쓴다(Canon에 아직 없다).
/// - 액션을 실행한다: ``CanonButton``을 쓴다.
///
/// ### 제약
/// - `checked`는 `Binding`이다. Canon에는 초기값만 받는 형태가 없다.
/// - `label`은 비어 있으면 안 된다(debug assertion).
/// - Switch에는 `required`, 검증, read-only 모드가 없다.
/// - 사용할 수 없게 하려면 `.disabled(true)`를 적용하고, 그 이유를 가까운 텍스트로 설명한다.
///
/// ### 접근성
/// - 네이티브 switch 의미를 쓴다. 보이는 label이 accessibility label이다.
/// - `description`은 switch가 켜졌을 때 무엇이 바뀌는지 말한다. "on"이나 "off"를 반복하지 않는다. label 다음에 읽힌다.
/// - 터치 영역은 switch와 label 행이고 높이는 최소 44pt다. description을 눌러도 상태는 바뀌지 않는다.
///
/// ### 예시
/// ```swift
/// CanonSwitch("Notifications", checked: $notificationsOn,
///             description: "Get a push notification for new messages.")
/// ```
public struct CanonSwitch: View {
    let label: String
    @Binding var checked: Bool
    let description: String?

    /// switch를 만든다.
    ///
    /// - Parameters:
    ///   - label: 보이는 label이다. 텍스트만 쓰며 비어 있으면 안 된다.
    ///   - checked: 현재 상태와 그 변경 통로다.
    ///   - description: 설정을 켠 결과를 설명하는 텍스트다.
    public init(_ label: String, checked: Binding<Bool>, description: String? = nil) {
        let problems = canonToggleProblems(component: "CanonSwitch", label: label, validation: .valid)
        assert(problems.isEmpty, problems.joined(separator: "; "))
        self.label = label
        self._checked = checked
        self.description = description
    }

    public var body: some View {
        Toggle(isOn: $checked) {
            Text(label)
        }
        .toggleStyle(CanonSwitchStyle(label: label, description: description))
        .accessibilityHint(Text(canonAccessibilityHint(description: description, validation: .valid) ?? ""))
    }
}

/// Toggle의 switch 의미를 유지하고 모양만 Canon으로 그리는 style이다.
struct CanonSwitchStyle: ToggleStyle {
    let label: String
    let description: String?

    func makeBody(configuration: Configuration) -> some View {
        VStack(alignment: .leading, spacing: CanonSpacing.spacing050) {
            // 터치 영역은 React와 같이 switch와 label 행이다. description을 눌러도 상태는 바뀌지 않는다.
            Button {
                configuration.isOn.toggle()
            } label: {
                CanonSwitchRow(label: label, on: configuration.isOn)
            }
            .buttonStyle(CanonPressedStyle())
            if let description {
                CanonSupportingText(text: description, role: .description)
            }
        }
    }
}

/// switch와 label 행이다. 높이는 최소 44pt다.
struct CanonSwitchRow: View {
    let label: String
    let on: Bool

    @Environment(\.canonTheme) private var theme
    @Environment(\.colorScheme) private var colorScheme
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.canonIsPressed) private var isPressed

    var body: some View {
        let colors = theme.colors(colorScheme)
        let palette = CanonSwitchPalette(colors: colors, on: on, pressed: isPressed, disabled: !isEnabled)
        let style = CanonToggleMetrics.labelStyle
        let scale = { (value: CGFloat) in canonScaledValue(value, relativeTo: style, dynamicTypeSize: dynamicTypeSize) }
        let height = scale(CanonToggleMetrics.controlSize)
        let width = scale(CanonToggleMetrics.switchWidth)
        let thumb = scale(CanonToggleMetrics.thumbSize)
        let inset = scale(CanonToggleMetrics.thumbInset)

        HStack(alignment: .center, spacing: CanonSpacing.spacing100) {
                Capsule()
                    .fill(palette.track)
                    .frame(width: width, height: height)
                    .overlay(alignment: on ? .trailing : .leading) {
                        Circle()
                            .fill(palette.thumb)
                            .canonShadow(CanonShadow.shadowSm, in: Circle())
                            .frame(width: thumb, height: thumb)
                            .padding(inset)
                    }
                    .animation(reduceMotion ? nil : .easeOut(duration: 0.12), value: on)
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
