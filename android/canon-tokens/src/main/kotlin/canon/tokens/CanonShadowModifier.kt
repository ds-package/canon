package canon.tokens

import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.dropShadow
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.shadow.Shadow
import androidx.compose.ui.unit.DpOffset

/**
 * [CanonShadow] 토큰의 층을 [shape] 모양의 그림자로 그린다.
 *
 * 층마다 `dropShadow` 하나를 쓰고, CSS처럼 목록의 첫 층이 가장 위에 보이도록 마지막 층부터 그린다.
 * elevation 기반 `Modifier.shadow`는 쓰지 않는다(docs/decisions/mobile-tokens.md 결정 13).
 *
 * ### 제약
 * - [shape]는 그림자를 그리는 컴포넌트의 모서리 반경 토큰으로 만든 모양을 넘긴다.
 * - CSS `blur`를 Compose 그림자 `radius`로 옮기는 배율은 아직 정하지 않았다. 확정 전까지 같은 값을 쓴다.
 *
 * @param layers [CanonShadow]의 값이다. 빈 목록이면 아무것도 그리지 않는다.
 * @param shape 그림자의 모양이다.
 */
fun Modifier.canonShadow(layers: List<CanonShadowLayer>, shape: Shape): Modifier =
    canonShadowsInDrawOrder(layers).fold(this) { modifier, shadow -> modifier.dropShadow(shape, shadow) }

/** 토큰 층을 그리는 순서(아래 층부터)의 Compose [Shadow]로 바꾼다. */
internal fun canonShadowsInDrawOrder(layers: List<CanonShadowLayer>): List<Shadow> =
    layers.asReversed().map { layer ->
        Shadow(
            radius = layer.blur,
            color = layer.color,
            spread = layer.spread,
            offset = DpOffset(layer.x, layer.y),
        )
    }
