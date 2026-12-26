import CanonTokens
import SwiftUI
import UIKit

/// 한 상태의 Button 색이다. 고르는 규칙은 React `styles.css`의 Button variant와 같다.
struct CanonButtonPalette: Equatable {
    let background: Color
    let foreground: Color
    let border: Color
    /// 눌린 동안 배경 위에 얹는 색이다.
    let pressedOverlay: Color

    /// - Parameters:
    ///   - disabled: view가 disabled이고 pending이 아닐 때 `true`다. pending은 원래 색을 유지한다.
    init(_ variant: CanonButtonVariant, colors: CanonColors, disabled: Bool) {
        if disabled {
            background = colors.controlDisabled
            foreground = colors.textDisabled
            border = colors.borderDisabled
            pressedOverlay = .clear
            return
        }
        switch variant {
        case .primary:
            background = colors.controlAccent
            foreground = colors.textOnStatus
            border = .clear
            pressedOverlay = colors.overlayPressedInverse
        case .secondary:
            background = colors.controlNeutral
            foreground = colors.textDefault
            border = .clear
            pressedOverlay = colors.overlayPressed
        case .quiet:
            background = .clear
            foreground = colors.textDefault
            border = .clear
            pressedOverlay = colors.overlayPressed
        case .destructive:
            background = colors.statusNegativeDefault
            foreground = colors.textOnStatus
            border = .clear
            pressedOverlay = colors.overlayPressedInverse
        }
    }
}

/// size별 치수다. 값은 React `styles.css`의 Button size와 같은 토큰이다.
struct CanonButtonMetrics: Equatable {
    /// Dynamic Type 기준 크기의 보이는 최소 높이다.
    let height: CGFloat
    let horizontalPadding: CGFloat
    let textStyle: CanonTextStyle
    let iconSize: CGFloat

    init(_ size: CanonButtonSize) {
        switch size {
        case .lg:
            height = CanonControl.heightLg
            horizontalPadding = CanonSpacing.spacing200
            textStyle = CanonTypography.label16
            iconSize = CanonIcon.size20
        case .md:
            height = CanonControl.heightMd
            horizontalPadding = CanonSpacing.spacing150
            textStyle = CanonTypography.label14
            iconSize = CanonIcon.size18
        case .sm:
            height = CanonControl.heightSm
            horizontalPadding = CanonSpacing.spacing100
            textStyle = CanonTypography.label13
            iconSize = CanonIcon.size14
        }
    }

    static func cornerRadius(_ size: CanonButtonSize, radius: CanonRadius) -> CGFloat {
        switch size {
        case .lg: radius.radius2xl
        case .md: radius.radiusLg
        case .sm: radius.radiusMd
        }
    }
}

/// iOS 터치 영역 하한이다(docs/decisions/mobile-foundation.md, Human Interface Guidelines의 기본 control 크기).
let canonMinimumTouchTarget: CGFloat = 44

/// debug assertion으로 검사하는 조건이다. 실패한 조건의 설명을 돌려준다.
func canonButtonProblems(label: String?, accessibilityLabel: String?, pending: Bool, pendingLabel: String) -> [String] {
    var problems: [String] = []
    let blank = { (text: String) in text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty }
    if let label, blank(label) { problems.append("CanonButton requires a non-empty label") }
    if let accessibilityLabel, blank(accessibilityLabel) {
        problems.append("CanonIconButton requires a non-empty accessibilityLabel")
    }
    if pending && blank(pendingLabel) { problems.append("pendingLabel must be non-empty while pending") }
    return problems
}

struct CanonButtonStyle: ButtonStyle {
    let variant: CanonButtonVariant
    let size: CanonButtonSize
    let iconShape: CanonIconButtonShape?
    let pending: Bool

    func makeBody(configuration: Configuration) -> some View {
        CanonButtonChrome(
            variant: variant, size: size, iconShape: iconShape, pending: pending,
            isPressed: configuration.isPressed, label: configuration.label
        )
    }
}

/// Button 한 개의 배경, 테두리, 눌림, pending 표시와 터치 영역을 그린다.
struct CanonButtonChrome<Label: View>: View {
    let variant: CanonButtonVariant
    let size: CanonButtonSize
    /// IconButton이면 외곽선이고, 텍스트 Button이면 `nil`이다.
    let iconShape: CanonIconButtonShape?
    let pending: Bool
    let isPressed: Bool
    let label: Label

    @Environment(\.canonTheme) private var theme
    @Environment(\.colorScheme) private var colorScheme
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize

    var body: some View {
        let metrics = CanonButtonMetrics(size)
        let palette = CanonButtonPalette(variant, colors: theme.colors(colorScheme), disabled: !isEnabled && !pending)
        let height = canonScaledValue(metrics.height, relativeTo: metrics.textStyle, dynamicTypeSize: dynamicTypeSize)
        let iconSize = canonScaledValue(metrics.iconSize, relativeTo: metrics.textStyle, dynamicTypeSize: dynamicTypeSize)
        let shape = RoundedRectangle(cornerRadius: cornerRadius(metrics))

        label
            .opacity(pending ? 0 : 1)
            .overlay {
                if pending { CanonSpinner(size: iconSize) }
            }
            .foregroundColor(palette.foreground)
            .environment(\.canonButtonIconSize, iconSize)
            .padding(.horizontal, iconShape == nil ? metrics.horizontalPadding : 0)
            .frame(minWidth: iconShape == nil ? nil : height, minHeight: height)
            .background(shape.fill(palette.background))
            .overlay(shape.fill(isPressed && !pending ? palette.pressedOverlay : .clear))
            .overlay(shape.strokeBorder(palette.border, lineWidth: CanonBorder.widthDefault))
            .frame(minWidth: canonMinimumTouchTarget, minHeight: canonMinimumTouchTarget)
            .contentShape(Rectangle())
    }

    private func cornerRadius(_ metrics: CanonButtonMetrics) -> CGFloat {
        iconShape == .round ? theme.radius.radiusFull : CanonButtonMetrics.cornerRadius(size, radius: theme.radius)
    }
}

private struct CanonButtonIconSizeKey: EnvironmentKey {
    static let defaultValue: CGFloat = CanonIcon.size18
}

extension EnvironmentValues {
    var canonButtonIconSize: CGFloat {
        get { self[CanonButtonIconSizeKey.self] }
        set { self[CanonButtonIconSizeKey.self] = newValue }
    }
}

/// Button 안의 장식 아이콘이다. 크기와 색은 Button이 정하고 보조 기술에서 숨긴다.
struct CanonButtonIcon: View {
    let image: Image
    @Environment(\.canonButtonIconSize) private var size

    var body: some View {
        image
            .renderingMode(.template)
            .resizable()
            .scaledToFit()
            .frame(width: size, height: size)
            .accessibilityHidden(true)
    }
}

/// pending 동안 label 자리에 그리는 원호다. React spinner와 같이 2pt 선, 3/4 원, 640ms 회전이고,
/// 동작 줄이기 설정에서는 회전하지 않는다.
struct CanonSpinner: View {
    let size: CGFloat
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var rotating = false

    var body: some View {
        Circle()
            .trim(from: 0, to: 0.75)
            .stroke(style: StrokeStyle(lineWidth: 2))
            .frame(width: size, height: size)
            .rotationEffect(.degrees(rotating ? 360 : 0))
            .onAppear {
                guard !reduceMotion else { return }
                withAnimation(.linear(duration: 0.64).repeatForever(autoreverses: false)) { rotating = true }
            }
            .accessibilityHidden(true)
    }
}

/// pending 상태를 접근성 값으로 노출하고, VoiceOver focus가 있을 때 pending 시작을 알린다(결정 15).
struct CanonPendingAccessibility: ViewModifier {
    let pending: Bool
    let pendingLabel: String
    @Environment(\.accessibilityVoiceOverEnabled) private var voiceOverEnabled

    func body(content: Content) -> some View {
        let valued = content.accessibilityValue(Text(pending ? pendingLabel : ""))
        // VoiceOver가 꺼져 있으면 알릴 대상이 없으므로 focus를 추적하지 않는다.
        if voiceOverEnabled {
            valued.modifier(CanonPendingAnnouncement(pending: pending, pendingLabel: pendingLabel))
        } else {
            valued
        }
    }
}

private struct CanonPendingAnnouncement: ViewModifier {
    let pending: Bool
    let pendingLabel: String
    @AccessibilityFocusState private var isAccessibilityFocused: Bool

    func body(content: Content) -> some View {
        content
            .accessibilityFocused($isAccessibilityFocused)
            .onChange(of: pending) { isPending in
                if isPending && isAccessibilityFocused {
                    UIAccessibility.post(notification: .announcement, argument: pendingLabel)
                }
            }
    }
}
