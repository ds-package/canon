// 생성된 파일이다. 직접 고치지 않는다. 원본은 @canon/tokens 2.0.0이고 packages/tokens/scripts/build-mobile.js가 만든다.
package canon.tokens

import androidx.compose.runtime.Immutable
import androidx.compose.ui.graphics.Color

/** semantic 색 세트다. light와 dark가 각각 한 세트이고, 테마 루트에서 한 세트를 고른다. */
@Immutable
data class CanonColors(
    val backgroundDefault: Color,
    val backgroundInverse: Color,
    val backgroundLow: Color,
    val surfaceDefault: Color,
    val surfaceRaised: Color,
    val surfaceOverlay: Color,
    val surfaceTinted: Color,
    val surfaceAccent: Color,
    val textDefault: Color,
    val textLow: Color,
    val textLowest: Color,
    val textDisabled: Color,
    val textInverse: Color,
    val textLink: Color,
    val textPlaceholder: Color,
    val textHelper: Color,
    val textOnStatus: Color,
    val iconDefault: Color,
    val iconLow: Color,
    val iconDisabled: Color,
    val iconInverse: Color,
    val borderDefault: Color,
    val borderEmphasis: Color,
    val borderFocus: Color,
    val borderSelected: Color,
    val borderDisabled: Color,
    val controlNeutral: Color,
    val controlAccent: Color,
    val controlDisabled: Color,
    val controlSelected: Color,
    val controlSelectedHover: Color,
    val controlSelectedPressed: Color,
    val controlInverse: Color,
    val overlayHover: Color,
    val overlayPressed: Color,
    val overlayScrim: Color,
    val overlayPressedInverse: Color,
    val overlayHoverInverse: Color,
    val staticWhite: Color,
    val staticBlack: Color,
    val statusInformativeLow: Color,
    val statusInformativeEmphasis: Color,
    val statusInformativeDefault: Color,
    val statusPositiveLow: Color,
    val statusPositiveEmphasis: Color,
    val statusPositiveDefault: Color,
    val statusNoticeLow: Color,
    val statusNoticeEmphasis: Color,
    val statusNoticeDefault: Color,
    val statusNegativeLow: Color,
    val statusNegativeEmphasis: Color,
    val statusNegativeDefault: Color,
)

internal fun lightColors(tint: TintPalette, brand: BrandPalette) = CanonColors(
    backgroundDefault = Primitive.White, // {color.white}
    backgroundInverse = Primitive.Gray1100, // {color.gray.1100}
    backgroundLow = tint.backgroundLow, // {tint.cool.background.low}
    surfaceDefault = tint.surfaceDefault, // {tint.cool.surface.default}
    surfaceRaised = tint.surfaceRaised, // {tint.cool.surface.raised}
    surfaceOverlay = tint.surfaceOverlay, // {tint.cool.surface.overlay}
    surfaceTinted = tint.surfaceTinted, // {tint.cool.surface.tinted}
    surfaceAccent = brand.c50, // {brand.default.50}
    textDefault = Primitive.Gray1000, // {color.gray.1000}
    textLow = Primitive.Gray900, // {color.gray.900}
    textLowest = Primitive.Gray800, // {color.gray.800}
    textDisabled = Primitive.Gray500, // {color.gray.500}
    textInverse = Primitive.White, // {color.white}
    textLink = brand.c600, // {brand.default.600}
    textPlaceholder = Primitive.Gray800, // {color.gray.800}
    textHelper = Primitive.Gray800, // {color.gray.800}
    textOnStatus = Primitive.White, // {color.white}
    iconDefault = Primitive.Gray1000, // {color.gray.1000}
    iconLow = Primitive.Gray900, // {color.gray.900}
    iconDisabled = Primitive.Gray500, // {color.gray.500}
    iconInverse = Primitive.White, // {color.white}
    borderDefault = tint.borderDefault, // {tint.cool.border.default}
    borderEmphasis = tint.borderEmphasis, // {tint.cool.border.emphasis}
    borderFocus = Primitive.Blue600, // {color.blue.600}
    borderSelected = brand.c950, // {brand.default.950}
    borderDisabled = tint.borderDisabled, // {tint.cool.border.disabled}
    controlNeutral = tint.controlNeutral, // {tint.cool.control.neutral}
    controlAccent = brand.c1000, // {brand.default.1000}
    controlDisabled = tint.controlDisabled, // {tint.cool.control.disabled}
    controlSelected = Primitive.Gray1000, // {color.gray.1000}
    controlSelectedHover = Primitive.Gray950, // {color.gray.950}
    controlSelectedPressed = Primitive.Gray950, // {color.gray.950}
    controlInverse = Primitive.Gray1100, // {color.gray.1100}
    overlayHover = Primitive.BlackAlpha50, // {color.blackAlpha.50}
    overlayPressed = Primitive.BlackAlpha50, // {color.blackAlpha.50}
    overlayScrim = Primitive.BlackAlpha500, // {color.blackAlpha.500}
    overlayPressedInverse = Primitive.WhiteAlpha50, // {color.whiteAlpha.50}
    overlayHoverInverse = Primitive.WhiteAlpha50, // {color.whiteAlpha.50}
    staticWhite = Primitive.White, // {color.white}
    staticBlack = Primitive.Black, // {color.black}
    statusInformativeLow = Primitive.Blue50, // {color.blue.50}
    statusInformativeEmphasis = Primitive.Blue800, // {color.blue.800}
    statusInformativeDefault = Primitive.Blue600, // {color.blue.600}
    statusPositiveLow = Primitive.Green50, // {color.green.50}
    statusPositiveEmphasis = Primitive.Green800, // {color.green.800}
    statusPositiveDefault = Primitive.Green700, // {color.green.700}
    statusNoticeLow = Primitive.Yellow50, // {color.yellow.50}
    statusNoticeEmphasis = Primitive.Yellow900, // {color.yellow.900}
    statusNoticeDefault = Primitive.Yellow500, // {color.yellow.500}
    statusNegativeLow = Primitive.Red50, // {color.red.50}
    statusNegativeEmphasis = Primitive.Red800, // {color.red.800}
    statusNegativeDefault = Primitive.Red600, // {color.red.600}
)

@Suppress("UNUSED_PARAMETER")
internal fun darkColors(tint: TintPalette, brand: BrandPalette) = CanonColors(
    backgroundDefault = Primitive.Gray1000, // {color.gray.1000}
    backgroundInverse = Primitive.White, // {color.white}
    backgroundLow = Primitive.Gray1100, // {color.gray.1100}
    surfaceDefault = Primitive.Gray1000, // {color.gray.1000}
    surfaceRaised = Primitive.Gray975, // {color.gray.975}
    surfaceOverlay = Primitive.Gray900, // {color.gray.900}
    surfaceTinted = Primitive.Gray950, // {color.gray.950}
    surfaceAccent = brand.c950, // {brand.default.950}
    textDefault = Primitive.White, // {color.white}
    textLow = Primitive.Gray300, // {color.gray.300}
    textLowest = Primitive.Gray600, // {color.gray.600}
    textDisabled = Primitive.Gray800, // {color.gray.800}
    textInverse = Primitive.Gray1000, // {color.gray.1000}
    textLink = brand.c400, // {brand.default.400}
    textPlaceholder = Primitive.Gray600, // {color.gray.600}
    textHelper = Primitive.Gray500, // {color.gray.500}
    textOnStatus = Primitive.White, // {color.white}
    iconDefault = Primitive.Gray100, // {color.gray.100}
    iconLow = Primitive.Gray500, // {color.gray.500}
    iconDisabled = Primitive.Gray800, // {color.gray.800}
    iconInverse = Primitive.Black, // {color.black}
    borderDefault = Primitive.Gray950, // {color.gray.950}
    borderEmphasis = Primitive.Gray800, // {color.gray.800}
    borderFocus = Primitive.Blue300, // {color.blue.300}
    borderSelected = brand.c50, // {brand.default.50}
    borderDisabled = Primitive.Gray1000, // {color.gray.1000}
    controlNeutral = Primitive.Gray950, // {color.gray.950}
    controlAccent = brand.c400, // {brand.default.400}
    controlDisabled = Primitive.Gray1000, // {color.gray.1000}
    controlSelected = Primitive.Gray50, // {color.gray.50}
    controlSelectedHover = Primitive.Gray100, // {color.gray.100}
    controlSelectedPressed = Primitive.Gray100, // {color.gray.100}
    controlInverse = Primitive.White, // {color.white}
    overlayHover = Primitive.WhiteAlpha50, // {color.whiteAlpha.50}
    overlayPressed = Primitive.WhiteAlpha50, // {color.whiteAlpha.50}
    overlayScrim = Primitive.BlackAlpha700, // {color.blackAlpha.700}
    overlayPressedInverse = Primitive.BlackAlpha50, // {color.blackAlpha.50}
    overlayHoverInverse = Primitive.BlackAlpha50, // {color.blackAlpha.50}
    staticWhite = Primitive.White, // {color.white}
    staticBlack = Primitive.Black, // {color.black}
    statusInformativeLow = Primitive.Blue950, // {color.blue.950}
    statusInformativeEmphasis = Primitive.Blue300, // {color.blue.300}
    statusInformativeDefault = Primitive.Blue600, // {color.blue.600}
    statusPositiveLow = Primitive.Green950, // {color.green.950}
    statusPositiveEmphasis = Primitive.Green300, // {color.green.300}
    statusPositiveDefault = Primitive.Green700, // {color.green.700}
    statusNoticeLow = Primitive.Yellow950, // {color.yellow.950}
    statusNoticeEmphasis = Primitive.Yellow300, // {color.yellow.300}
    statusNoticeDefault = Primitive.Yellow500, // {color.yellow.500}
    statusNegativeLow = Primitive.Red950, // {color.red.950}
    statusNegativeEmphasis = Primitive.Red300, // {color.red.300}
    statusNegativeDefault = Primitive.Red600, // {color.red.600}
)
