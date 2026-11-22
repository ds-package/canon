// 생성된 파일이다. 직접 고치지 않는다. 원본은 @canon/tokens 1.0.0이고 packages/tokens/scripts/build-mobile.js가 만든다.
package canon.tokens

import androidx.compose.runtime.Immutable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

/** CSS box-shadow 층 하나다. 길이는 dp이고 CSS 값을 그대로 담는다. 그리는 방법은 shadow modifier가 정한다. */
@Immutable
data class CanonShadowLayer(
    val x: Dp,
    val y: Dp,
    val blur: Dp,
    val spread: Dp,
    val color: Color,
)

/** 그림자 토큰이다. 각 값은 CSS 층 목록과 같은 순서다. */
object CanonShadow {
    val shadowNone: List<CanonShadowLayer> = emptyList()
    val shadowSm: List<CanonShadowLayer> = listOf(
        CanonShadowLayer(x = 0.dp, y = 1.dp, blur = 2.dp, spread = 0.dp, color = Color(red = 0 / 255f, green = 0 / 255f, blue = 0 / 255f, alpha = 0.05f)),
    )
    val shadowMd: List<CanonShadowLayer> = listOf(
        CanonShadowLayer(x = 0.dp, y = 4.dp, blur = 6.dp, spread = (-1).dp, color = Color(red = 0 / 255f, green = 0 / 255f, blue = 0 / 255f, alpha = 0.1f)),
        CanonShadowLayer(x = 0.dp, y = 2.dp, blur = 4.dp, spread = (-2).dp, color = Color(red = 0 / 255f, green = 0 / 255f, blue = 0 / 255f, alpha = 0.1f)),
    )
    val shadowLg: List<CanonShadowLayer> = listOf(
        CanonShadowLayer(x = 0.dp, y = 10.dp, blur = 15.dp, spread = (-3).dp, color = Color(red = 0 / 255f, green = 0 / 255f, blue = 0 / 255f, alpha = 0.1f)),
        CanonShadowLayer(x = 0.dp, y = 4.dp, blur = 6.dp, spread = (-4).dp, color = Color(red = 0 / 255f, green = 0 / 255f, blue = 0 / 255f, alpha = 0.1f)),
    )
    val shadowXl: List<CanonShadowLayer> = listOf(
        CanonShadowLayer(x = 0.dp, y = 20.dp, blur = 25.dp, spread = (-5).dp, color = Color(red = 0 / 255f, green = 0 / 255f, blue = 0 / 255f, alpha = 0.1f)),
        CanonShadowLayer(x = 0.dp, y = 8.dp, blur = 10.dp, spread = (-6).dp, color = Color(red = 0 / 255f, green = 0 / 255f, blue = 0 / 255f, alpha = 0.1f)),
    )
    val shadow2xl: List<CanonShadowLayer> = listOf(
        CanonShadowLayer(x = 0.dp, y = 25.dp, blur = 50.dp, spread = (-12).dp, color = Color(red = 0 / 255f, green = 0 / 255f, blue = 0 / 255f, alpha = 0.25f)),
    )
}
