// 생성된 파일이다. 직접 고치지 않는다. 원본은 @canon/tokens 1.0.0이고 packages/tokens/scripts/build-mobile.js가 만든다.
package canon.tokens

import androidx.compose.runtime.Immutable
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

/** shape 축 모드의 모서리 반경 스케일(dp)이다. */
@Immutable
data class CanonRadius(
    val radiusNone: Dp,
    val radiusXs: Dp,
    val radiusSm: Dp,
    val radiusMd: Dp,
    val radiusLg: Dp,
    val radiusXl: Dp,
    val radius2xl: Dp,
    val radius3xl: Dp,
    val radiusFull: Dp,
    val radius4xl: Dp,
) {
    internal companion object {
        val Default = CanonRadius(
            radiusNone = 0.dp,
            radiusXs = 2.dp,
            radiusSm = 4.dp,
            radiusMd = 6.dp,
            radiusLg = 8.dp,
            radiusXl = 10.dp,
            radius2xl = 12.dp,
            radius3xl = 14.dp,
            radiusFull = 9999.dp,
            radius4xl = 24.dp,
        )

        val Sharp = CanonRadius(
            radiusNone = 0.dp,
            radiusXs = 0.dp,
            radiusSm = 0.dp,
            radiusMd = 2.dp,
            radiusLg = 4.dp,
            radiusXl = 6.dp,
            radius2xl = 8.dp,
            radius3xl = 10.dp,
            radiusFull = 9999.dp,
            radius4xl = 12.dp,
        )

        val Soft = CanonRadius(
            radiusNone = 0.dp,
            radiusXs = 4.dp,
            radiusSm = 6.dp,
            radiusMd = 8.dp,
            radiusLg = 10.dp,
            radiusXl = 12.dp,
            radius2xl = 16.dp,
            radius3xl = 24.dp,
            radiusFull = 9999.dp,
            radius4xl = 24.dp,
        )

        fun of(shape: CanonShape): CanonRadius = when (shape) {
            CanonShape.Default -> Default
            CanonShape.Sharp -> Sharp
            CanonShape.Soft -> Soft
        }
    }
}
