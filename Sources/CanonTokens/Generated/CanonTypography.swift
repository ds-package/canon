// 생성된 파일이다. 직접 고치지 않는다. 원본은 @canon/tokens 2.0.0이고 packages/tokens/scripts/build-mobile.js가 만든다.
import SwiftUI

/// 합성 글자 스타일이다. 크기와 행 높이는 Dynamic Type 기준(Large) 값(pt)이다.
public struct CanonTextStyle: Equatable, Sendable {
    /// Pretendard static 폰트의 PostScript 이름이다.
    public let fontName: String
    /// 기준 글자 크기(pt)다.
    public let size: CGFloat
    /// 기준 크기에서의 행 높이(pt)다.
    public let lineHeight: CGFloat
    /// 글자 크기에 대한 자간 비율(em)이다.
    public let letterSpacing: CGFloat
    /// Dynamic Type 배율의 기준 text style이다.
    public let textStyle: Font.TextStyle

    /// 기준 크기와 text style로 만든 Pretendard 폰트다.
    public var font: Font { .custom(fontName, size: size, relativeTo: textStyle) }
}

public enum CanonTypography {
    public static let display48 = CanonTextStyle(fontName: "Pretendard-Bold", size: 48, lineHeight: 60, letterSpacing: -0.02, textStyle: .largeTitle)
    public static let display60 = CanonTextStyle(fontName: "Pretendard-Bold", size: 60, lineHeight: 72, letterSpacing: -0.02, textStyle: .largeTitle)
    public static let heading20 = CanonTextStyle(fontName: "Pretendard-SemiBold", size: 20, lineHeight: 28, letterSpacing: 0, textStyle: .title3)
    public static let heading24 = CanonTextStyle(fontName: "Pretendard-SemiBold", size: 24, lineHeight: 32, letterSpacing: 0, textStyle: .title2)
    public static let heading30 = CanonTextStyle(fontName: "Pretendard-SemiBold", size: 30, lineHeight: 40, letterSpacing: -0.01, textStyle: .title)
    public static let heading36 = CanonTextStyle(fontName: "Pretendard-SemiBold", size: 36, lineHeight: 48, letterSpacing: -0.01, textStyle: .largeTitle)
    public static let body13 = CanonTextStyle(fontName: "Pretendard-Regular", size: 13, lineHeight: 20, letterSpacing: 0, textStyle: .footnote)
    public static let body13Semibold = CanonTextStyle(fontName: "Pretendard-SemiBold", size: 13, lineHeight: 20, letterSpacing: 0, textStyle: .footnote)
    public static let body13Strong = CanonTextStyle(fontName: "Pretendard-SemiBold", size: 13, lineHeight: 20, letterSpacing: 0, textStyle: .footnote)
    public static let body14 = CanonTextStyle(fontName: "Pretendard-Regular", size: 14, lineHeight: 22, letterSpacing: 0, textStyle: .subheadline)
    public static let body14Semibold = CanonTextStyle(fontName: "Pretendard-SemiBold", size: 14, lineHeight: 22, letterSpacing: 0, textStyle: .subheadline)
    public static let body14Strong = CanonTextStyle(fontName: "Pretendard-SemiBold", size: 14, lineHeight: 22, letterSpacing: 0, textStyle: .subheadline)
    public static let body16 = CanonTextStyle(fontName: "Pretendard-Regular", size: 16, lineHeight: 26, letterSpacing: 0, textStyle: .callout)
    public static let body16Semibold = CanonTextStyle(fontName: "Pretendard-SemiBold", size: 16, lineHeight: 26, letterSpacing: 0, textStyle: .callout)
    public static let body16Strong = CanonTextStyle(fontName: "Pretendard-SemiBold", size: 16, lineHeight: 26, letterSpacing: 0, textStyle: .callout)
    public static let body18 = CanonTextStyle(fontName: "Pretendard-Regular", size: 18, lineHeight: 28, letterSpacing: 0, textStyle: .body)
    public static let body18Semibold = CanonTextStyle(fontName: "Pretendard-SemiBold", size: 18, lineHeight: 28, letterSpacing: 0, textStyle: .body)
    public static let body18Strong = CanonTextStyle(fontName: "Pretendard-SemiBold", size: 18, lineHeight: 28, letterSpacing: 0, textStyle: .body)
    public static let label10 = CanonTextStyle(fontName: "Pretendard-Medium", size: 10, lineHeight: 16, letterSpacing: 0, textStyle: .caption2)
    public static let label11 = CanonTextStyle(fontName: "Pretendard-Medium", size: 11, lineHeight: 16, letterSpacing: 0, textStyle: .caption2)
    public static let label12 = CanonTextStyle(fontName: "Pretendard-Medium", size: 12, lineHeight: 16, letterSpacing: 0, textStyle: .caption)
    public static let label12Semibold = CanonTextStyle(fontName: "Pretendard-SemiBold", size: 12, lineHeight: 16, letterSpacing: 0, textStyle: .caption)
    public static let label12Strong = CanonTextStyle(fontName: "Pretendard-SemiBold", size: 12, lineHeight: 16, letterSpacing: 0, textStyle: .caption)
    public static let label13 = CanonTextStyle(fontName: "Pretendard-Medium", size: 13, lineHeight: 18, letterSpacing: 0, textStyle: .footnote)
    public static let label13Semibold = CanonTextStyle(fontName: "Pretendard-SemiBold", size: 13, lineHeight: 18, letterSpacing: 0, textStyle: .footnote)
    public static let label13Strong = CanonTextStyle(fontName: "Pretendard-SemiBold", size: 13, lineHeight: 18, letterSpacing: 0, textStyle: .footnote)
    public static let label14 = CanonTextStyle(fontName: "Pretendard-Medium", size: 14, lineHeight: 20, letterSpacing: 0, textStyle: .subheadline)
    public static let label14Semibold = CanonTextStyle(fontName: "Pretendard-SemiBold", size: 14, lineHeight: 20, letterSpacing: 0, textStyle: .subheadline)
    public static let label14Strong = CanonTextStyle(fontName: "Pretendard-SemiBold", size: 14, lineHeight: 20, letterSpacing: 0, textStyle: .subheadline)
    public static let label16 = CanonTextStyle(fontName: "Pretendard-Medium", size: 16, lineHeight: 24, letterSpacing: 0, textStyle: .callout)
    public static let label16Semibold = CanonTextStyle(fontName: "Pretendard-SemiBold", size: 16, lineHeight: 24, letterSpacing: 0, textStyle: .callout)
    public static let label16Strong = CanonTextStyle(fontName: "Pretendard-SemiBold", size: 16, lineHeight: 24, letterSpacing: 0, textStyle: .callout)
    public static let label18 = CanonTextStyle(fontName: "Pretendard-Medium", size: 18, lineHeight: 28, letterSpacing: 0, textStyle: .body)
    public static let label18Semibold = CanonTextStyle(fontName: "Pretendard-SemiBold", size: 18, lineHeight: 28, letterSpacing: 0, textStyle: .body)
    public static let label18Strong = CanonTextStyle(fontName: "Pretendard-SemiBold", size: 18, lineHeight: 28, letterSpacing: 0, textStyle: .body)
    public static let caption10 = CanonTextStyle(fontName: "Pretendard-Regular", size: 10, lineHeight: 16, letterSpacing: 0, textStyle: .caption2)
    public static let caption11 = CanonTextStyle(fontName: "Pretendard-Regular", size: 11, lineHeight: 18, letterSpacing: 0, textStyle: .caption2)
    public static let caption12 = CanonTextStyle(fontName: "Pretendard-Regular", size: 12, lineHeight: 20, letterSpacing: 0, textStyle: .caption)
}
