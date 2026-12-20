// 생성된 파일이다. 직접 고치지 않는다. 원본은 @canon/tokens 2.0.0이고 packages/tokens/scripts/build-mobile.js가 만든다.
package canon.tokens

import androidx.compose.runtime.Immutable
import androidx.compose.ui.graphics.Color

/** 배경·표면·테두리·컨트롤 중립색의 색조 축의 모드다. 기본 모드(`Cool`)가 web `:root`의 값이다. */
enum class CanonTint {
    Cool,
    Warm
}

/** 브랜드 색 축의 모드다. 기본 모드(`Default`)가 web `:root`의 값이다. */
enum class CanonBrand {
    Default
}

/** 모서리 반경 축의 모드다. 기본 모드(`Default`)가 web `:root`의 값이다. */
enum class CanonShape {
    Default,
    Sharp,
    Soft
}

/** tint 축의 모드별 팔레트다. semantic 색이 현재 모드의 팔레트를 참조한다. */
@Immutable
internal data class TintPalette(
    val backgroundLow: Color,
    val surfaceDefault: Color,
    val surfaceRaised: Color,
    val surfaceOverlay: Color,
    val surfaceTinted: Color,
    val borderDefault: Color,
    val borderEmphasis: Color,
    val borderDisabled: Color,
    val controlNeutral: Color,
    val controlDisabled: Color,
) {
    companion object {
        val Cool = TintPalette(
            backgroundLow = Primitive.Gray50, // {color.gray.50}
            surfaceDefault = Primitive.White, // {color.white}
            surfaceRaised = Primitive.White, // {color.white}
            surfaceOverlay = Primitive.White, // {color.white}
            surfaceTinted = Primitive.Gray50, // {color.gray.50}
            borderDefault = Primitive.Gray200, // {color.gray.200}
            borderEmphasis = Primitive.Gray400, // {color.gray.400}
            borderDisabled = Primitive.Gray100, // {color.gray.100}
            controlNeutral = Primitive.Gray50, // {color.gray.50}
            controlDisabled = Primitive.Gray50, // {color.gray.50}
        )

        val Warm = TintPalette(
            backgroundLow = Primitive.Warm50, // {color.warm.50}
            surfaceDefault = Primitive.Warm50, // {color.warm.50}
            surfaceRaised = Primitive.Warm50, // {color.warm.50}
            surfaceOverlay = Primitive.Warm50, // {color.warm.50}
            surfaceTinted = Primitive.Warm50, // {color.warm.50}
            borderDefault = Primitive.Warm200, // {color.warm.200}
            borderEmphasis = Primitive.Warm400, // {color.warm.400}
            borderDisabled = Primitive.Warm100, // {color.warm.100}
            controlNeutral = Primitive.Warm100, // {color.warm.100}
            controlDisabled = Primitive.Warm100, // {color.warm.100}
        )

        fun of(mode: CanonTint): TintPalette = when (mode) {
            CanonTint.Cool -> Cool
            CanonTint.Warm -> Warm
        }
    }
}

/** brand 축의 모드별 팔레트다. semantic 색이 현재 모드의 팔레트를 참조한다. */
@Immutable
internal data class BrandPalette(
    val c50: Color,
    val c100: Color,
    val c200: Color,
    val c300: Color,
    val c400: Color,
    val c500: Color,
    val c600: Color,
    val c700: Color,
    val c800: Color,
    val c900: Color,
    val c950: Color,
    val c1000: Color,
) {
    companion object {
        val Default = BrandPalette(
            c50 = Primitive.Blue50, // {color.blue.50}
            c100 = Primitive.Blue100, // {color.blue.100}
            c200 = Primitive.Blue200, // {color.blue.200}
            c300 = Primitive.Blue300, // {color.blue.300}
            c400 = Primitive.Blue400, // {color.blue.400}
            c500 = Primitive.Blue500, // {color.blue.500}
            c600 = Primitive.Blue600, // {color.blue.600}
            c700 = Primitive.Blue700, // {color.blue.700}
            c800 = Primitive.Blue800, // {color.blue.800}
            c900 = Primitive.Blue900, // {color.blue.900}
            c950 = Primitive.Blue950, // {color.blue.950}
            c1000 = Primitive.Blue1000, // {color.blue.1000}
        )

        fun of(mode: CanonBrand): BrandPalette = when (mode) {
            CanonBrand.Default -> Default
        }
    }
}
