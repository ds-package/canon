// 생성된 파일이다. 직접 고치지 않는다. 원본은 @canon/tokens 2.0.0이고 packages/tokens/scripts/build-mobile.js가 만든다.
import SwiftUI

/// shape 축 모드의 모서리 반경 스케일(pt)이다.
public struct CanonRadius: Equatable, Sendable {
    public let radiusNone: CGFloat
    public let radiusXs: CGFloat
    public let radiusSm: CGFloat
    public let radiusMd: CGFloat
    public let radiusLg: CGFloat
    public let radiusXl: CGFloat
    public let radius2xl: CGFloat
    public let radius3xl: CGFloat
    public let radiusFull: CGFloat
    public let radius4xl: CGFloat

    static let `default` = CanonRadius(
        radiusNone: 0,
        radiusXs: 2,
        radiusSm: 4,
        radiusMd: 6,
        radiusLg: 8,
        radiusXl: 10,
        radius2xl: 12,
        radius3xl: 14,
        radiusFull: 9999,
        radius4xl: 24
    )

    static let sharp = CanonRadius(
        radiusNone: 0,
        radiusXs: 0,
        radiusSm: 0,
        radiusMd: 2,
        radiusLg: 4,
        radiusXl: 6,
        radius2xl: 8,
        radius3xl: 10,
        radiusFull: 9999,
        radius4xl: 12
    )

    static let soft = CanonRadius(
        radiusNone: 0,
        radiusXs: 4,
        radiusSm: 6,
        radiusMd: 8,
        radiusLg: 10,
        radiusXl: 12,
        radius2xl: 16,
        radius3xl: 24,
        radiusFull: 9999,
        radius4xl: 24
    )

    static func of(_ shape: CanonShape) -> CanonRadius {
        switch shape {
        case .`default`: return `default`
        case .sharp: return sharp
        case .soft: return soft
        }
    }
}
