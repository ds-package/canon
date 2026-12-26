import SwiftUI
import UIKit

extension View {
    /// Canon 글자 스타일의 글꼴, 행 높이, 자간을 현재 Dynamic Type 크기에 맞춰 적용한다.
    ///
    /// iOS 16 SwiftUI에는 행 높이 API가 없으므로 배율한 행 높이와 Pretendard 행 높이의 차이를
    /// 줄 간격과 위아래 여백으로 나눠 적용한다. 자간은 배율한 글자 크기에 em 값을 곱한다.
    /// 공식은 docs/decisions/mobile-tokens.md의 단위 변환 절이 정한다.
    ///
    /// - Parameter style: ``CanonTypography``의 스타일이다.
    public func canonTextStyle(_ style: CanonTextStyle) -> some View {
        modifier(CanonTextStyleModifier(style: style))
    }
}

struct CanonTextStyleModifier: ViewModifier {
    let style: CanonTextStyle
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize

    func body(content: Content) -> some View {
        let metrics = CanonTextMetrics(style: style, dynamicTypeSize: dynamicTypeSize)
        return content
            .font(style.font)
            .tracking(metrics.tracking)
            .lineSpacing(metrics.lineSpacing)
            .padding(.vertical, metrics.verticalPadding)
    }
}

/// Dynamic Type 크기에서 계산한 글자 스타일의 실제 값(pt)이다.
struct CanonTextMetrics: Equatable {
    /// 배율한 글자 크기다.
    let fontSize: CGFloat
    /// 배율한 행 높이다.
    let lineHeight: CGFloat
    /// 행 높이에서 Pretendard 자체 행 높이를 뺀 줄 간격이다.
    let lineSpacing: CGFloat
    /// 줄 간격의 절반이다. 첫 줄 위와 마지막 줄 아래에 둔다.
    let verticalPadding: CGFloat
    /// 배율한 글자 크기에 em 자간을 곱한 값이다.
    let tracking: CGFloat

    init(style: CanonTextStyle, dynamicTypeSize: DynamicTypeSize) {
        CanonFonts.register()
        let traits = UITraitCollection(preferredContentSizeCategory: UIContentSizeCategory(canon: dynamicTypeSize))
        let fontMetrics = UIFontMetrics(forTextStyle: UIFont.TextStyle(canon: style.textStyle))
        let base = UIFont(name: style.fontName, size: style.size) ?? .systemFont(ofSize: style.size)
        let font = fontMetrics.scaledFont(for: base, compatibleWith: traits)
        let scaledLineHeight = fontMetrics.scaledValue(for: style.lineHeight, compatibleWith: traits)
        let spacing = max(0, scaledLineHeight - font.lineHeight)
        fontSize = font.pointSize
        lineHeight = scaledLineHeight
        lineSpacing = spacing
        verticalPadding = spacing / 2
        tracking = style.letterSpacing * font.pointSize
    }
}

private extension UIContentSizeCategory {
    // iOS 17의 UIContentSizeCategory(_: DynamicTypeSize)를 쓰지 않으려고 직접 대응시킨다.
    init(canon size: DynamicTypeSize) {
        switch size {
        case .xSmall: self = .extraSmall
        case .small: self = .small
        case .medium: self = .medium
        case .large: self = .large
        case .xLarge: self = .extraLarge
        case .xxLarge: self = .extraExtraLarge
        case .xxxLarge: self = .extraExtraExtraLarge
        case .accessibility1: self = .accessibilityMedium
        case .accessibility2: self = .accessibilityLarge
        case .accessibility3: self = .accessibilityExtraLarge
        case .accessibility4: self = .accessibilityExtraExtraLarge
        case .accessibility5: self = .accessibilityExtraExtraExtraLarge
        @unknown default: self = .large
        }
    }
}

private extension UIFont.TextStyle {
    init(canon style: Font.TextStyle) {
        switch style {
        case .largeTitle: self = .largeTitle
        case .title: self = .title1
        case .title2: self = .title2
        case .title3: self = .title3
        case .headline: self = .headline
        case .subheadline: self = .subheadline
        case .body: self = .body
        case .callout: self = .callout
        case .footnote: self = .footnote
        case .caption: self = .caption1
        case .caption2: self = .caption2
        @unknown default: self = .body
        }
    }
}

/// Canon 컴포넌트가 글자 스타일과 같은 비율로 치수를 키울 때 쓰는 값이다.
///
/// `value`를 `style`의 Dynamic Type 기준 text style로 배율한다. 같은 package의 `CanonUI`만 쓴다.
package func canonScaledValue(_ value: CGFloat, relativeTo style: CanonTextStyle, dynamicTypeSize: DynamicTypeSize) -> CGFloat {
    let traits = UITraitCollection(preferredContentSizeCategory: UIContentSizeCategory(canon: dynamicTypeSize))
    return UIFontMetrics(forTextStyle: UIFont.TextStyle(canon: style.textStyle)).scaledValue(for: value, compatibleWith: traits)
}
