// 생성된 파일이다. 직접 고치지 않는다. 원본은 @canon/tokens 2.0.0이고 packages/tokens/scripts/build-mobile.js가 만든다.
import SwiftUI

/// 배경·표면·테두리·컨트롤 중립색의 색조 축의 모드다. 기본 모드(`cool`)가 web `:root`의 값이다.
public enum CanonTint: Hashable, Sendable {
    case cool
    case warm
}

/// 브랜드 색 축의 모드다. 기본 모드(`default`)가 web `:root`의 값이다.
public enum CanonBrand: Hashable, Sendable {
    case `default`
}

/// 모서리 반경 축의 모드다. 기본 모드(`default`)가 web `:root`의 값이다.
public enum CanonShape: Hashable, Sendable {
    case `default`
    case sharp
    case soft
}

/// tint 축의 모드별 팔레트다. semantic 색이 현재 모드의 팔레트를 참조한다.
struct TintPalette: Equatable, Sendable {
    let backgroundLow: Color
    let surfaceDefault: Color
    let surfaceRaised: Color
    let surfaceOverlay: Color
    let surfaceTinted: Color
    let borderDefault: Color
    let borderEmphasis: Color
    let borderDisabled: Color
    let controlNeutral: Color
    let controlDisabled: Color

    static let cool = TintPalette(
        backgroundLow: Primitive.gray50, // {color.gray.50}
        surfaceDefault: Primitive.white, // {color.white}
        surfaceRaised: Primitive.white, // {color.white}
        surfaceOverlay: Primitive.white, // {color.white}
        surfaceTinted: Primitive.gray50, // {color.gray.50}
        borderDefault: Primitive.gray200, // {color.gray.200}
        borderEmphasis: Primitive.gray400, // {color.gray.400}
        borderDisabled: Primitive.gray100, // {color.gray.100}
        controlNeutral: Primitive.gray50, // {color.gray.50}
        controlDisabled: Primitive.gray50 // {color.gray.50}
    )

    static let warm = TintPalette(
        backgroundLow: Primitive.warm50, // {color.warm.50}
        surfaceDefault: Primitive.warm50, // {color.warm.50}
        surfaceRaised: Primitive.warm50, // {color.warm.50}
        surfaceOverlay: Primitive.warm50, // {color.warm.50}
        surfaceTinted: Primitive.warm50, // {color.warm.50}
        borderDefault: Primitive.warm200, // {color.warm.200}
        borderEmphasis: Primitive.warm400, // {color.warm.400}
        borderDisabled: Primitive.warm100, // {color.warm.100}
        controlNeutral: Primitive.warm100, // {color.warm.100}
        controlDisabled: Primitive.warm100 // {color.warm.100}
    )

    static func of(_ mode: CanonTint) -> TintPalette {
        switch mode {
        case .cool: return cool
        case .warm: return warm
        }
    }
}

/// brand 축의 모드별 팔레트다. semantic 색이 현재 모드의 팔레트를 참조한다.
struct BrandPalette: Equatable, Sendable {
    let c50: Color
    let c100: Color
    let c200: Color
    let c300: Color
    let c400: Color
    let c500: Color
    let c600: Color
    let c700: Color
    let c800: Color
    let c900: Color
    let c950: Color
    let c1000: Color

    static let `default` = BrandPalette(
        c50: Primitive.blue50, // {color.blue.50}
        c100: Primitive.blue100, // {color.blue.100}
        c200: Primitive.blue200, // {color.blue.200}
        c300: Primitive.blue300, // {color.blue.300}
        c400: Primitive.blue400, // {color.blue.400}
        c500: Primitive.blue500, // {color.blue.500}
        c600: Primitive.blue600, // {color.blue.600}
        c700: Primitive.blue700, // {color.blue.700}
        c800: Primitive.blue800, // {color.blue.800}
        c900: Primitive.blue900, // {color.blue.900}
        c950: Primitive.blue950, // {color.blue.950}
        c1000: Primitive.blue1000 // {color.blue.1000}
    )

    static func of(_ mode: CanonBrand) -> BrandPalette {
        switch mode {
        case .`default`: return `default`
        }
    }
}
