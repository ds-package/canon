// 생성된 파일이다. 직접 고치지 않는다. 원본은 @canon/tokens 2.0.0이고 packages/tokens/scripts/build-mobile.js가 만든다.
import SwiftUI

/// CSS box-shadow 층 하나다. 길이는 pt이고 CSS 값을 그대로 담는다. 그리는 방법은 shadow modifier가 정한다.
public struct CanonShadowLayer: Equatable, Sendable {
    public let x: CGFloat
    public let y: CGFloat
    public let blur: CGFloat
    public let spread: CGFloat
    public let color: Color
}

/// 그림자 토큰이다. 각 값은 CSS 층 목록과 같은 순서다.
public enum CanonShadow {
    public static let shadowNone: [CanonShadowLayer] = []
    public static let shadowSm: [CanonShadowLayer] = [
        CanonShadowLayer(x: 0, y: 1, blur: 2, spread: 0, color: Color(.sRGB, red: 0 / 255, green: 0 / 255, blue: 0 / 255, opacity: 0.05)),
    ]
    public static let shadowMd: [CanonShadowLayer] = [
        CanonShadowLayer(x: 0, y: 4, blur: 6, spread: -1, color: Color(.sRGB, red: 0 / 255, green: 0 / 255, blue: 0 / 255, opacity: 0.1)),
        CanonShadowLayer(x: 0, y: 2, blur: 4, spread: -2, color: Color(.sRGB, red: 0 / 255, green: 0 / 255, blue: 0 / 255, opacity: 0.1)),
    ]
    public static let shadowLg: [CanonShadowLayer] = [
        CanonShadowLayer(x: 0, y: 10, blur: 15, spread: -3, color: Color(.sRGB, red: 0 / 255, green: 0 / 255, blue: 0 / 255, opacity: 0.1)),
        CanonShadowLayer(x: 0, y: 4, blur: 6, spread: -4, color: Color(.sRGB, red: 0 / 255, green: 0 / 255, blue: 0 / 255, opacity: 0.1)),
    ]
    public static let shadowXl: [CanonShadowLayer] = [
        CanonShadowLayer(x: 0, y: 20, blur: 25, spread: -5, color: Color(.sRGB, red: 0 / 255, green: 0 / 255, blue: 0 / 255, opacity: 0.1)),
        CanonShadowLayer(x: 0, y: 8, blur: 10, spread: -6, color: Color(.sRGB, red: 0 / 255, green: 0 / 255, blue: 0 / 255, opacity: 0.1)),
    ]
    public static let shadow2xl: [CanonShadowLayer] = [
        CanonShadowLayer(x: 0, y: 25, blur: 50, spread: -12, color: Color(.sRGB, red: 0 / 255, green: 0 / 255, blue: 0 / 255, opacity: 0.25)),
    ]
}
