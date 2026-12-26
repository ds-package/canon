package canon.ui

import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.runtime.Immutable
import androidx.compose.ui.Modifier
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.graphics.vector.addPathNodes
import androidx.compose.ui.unit.dp
import canon.tokens.CanonColors
import canon.tokens.CanonIcon
import canon.tokens.CanonSpacing
import canon.tokens.CanonTypography

/** 보조 기술에 필수 항목임을 알리는 Canon 고정 문구다. React와 같은 영어 기본값이고 지역화 방식은 미정이다. */
internal const val CanonRequiredPhrase = "Required"

/** Checkbox control 한 상태의 색이다. 고르는 규칙은 React `styles.css`의 Checkbox와 같다. */
@Immutable
internal data class CanonCheckboxPalette(val background: Color, val border: Color, val icon: Color, val label: Color) {
    companion object {
        /** [selected]는 checked이거나 indeterminate이면 `true`다. */
        fun of(colors: CanonColors, selected: Boolean, pressed: Boolean, invalid: Boolean, disabled: Boolean): CanonCheckboxPalette {
            if (disabled) return CanonCheckboxPalette(colors.controlDisabled, colors.borderDisabled, colors.iconDisabled, colors.textDisabled)
            if (selected) {
                val fill = if (pressed) colors.controlSelectedPressed else colors.controlSelected
                // React에서 invalid 테두리는 선택 테두리를 덮고, 눌린 선택 테두리는 invalid를 덮는다.
                val border = if (invalid && !pressed) colors.statusNegativeDefault else fill
                return CanonCheckboxPalette(fill, border, colors.textInverse, colors.textDefault)
            }
            val border = if (invalid) colors.statusNegativeDefault else colors.borderDefault
            return CanonCheckboxPalette(colors.surfaceDefault, border, colors.textInverse, colors.textDefault)
        }
    }
}

/** Switch 한 상태의 색이다. 고르는 규칙은 React `styles.css`의 Switch와 같다. */
@Immutable
internal data class CanonSwitchPalette(val track: Color, val thumb: Color, val label: Color) {
    companion object {
        fun of(colors: CanonColors, on: Boolean, pressed: Boolean, disabled: Boolean): CanonSwitchPalette {
            val track = when {
                disabled -> colors.controlDisabled
                on && pressed -> colors.controlSelectedPressed
                on -> colors.controlSelected
                else -> colors.controlNeutral
            }
            return CanonSwitchPalette(
                track = track,
                thumb = if (on) colors.textInverse else colors.surfaceDefault,
                label = if (disabled) colors.textDisabled else colors.textDefault,
            )
        }
    }
}

/** 필수 Checkbox의 state description이다. checked, unchecked, mixed 뒤에 고정 문구를 덧붙인다. */
internal fun canonCheckboxStateDescription(checked: Boolean, indeterminate: Boolean): String {
    val state = if (indeterminate) "mixed" else if (checked) "checked" else "unchecked"
    return "$state, $CanonRequiredPhrase"
}

/** debug check로 검사하는 조건이다. 실패한 조건의 설명을 돌려준다. */
internal fun canonToggleProblems(component: String, label: String, validation: CanonValidation): List<String> = buildList {
    if (label.isBlank()) add("$component requires a non-empty label")
    if (validation is CanonValidation.Invalid && validation.errorMessage.isBlank()) add("$component requires a non-empty errorMessage when invalid")
}

/** label·description·오류 문구의 글자 스타일과 control 크기다. 값은 React `styles.css`와 같은 토큰이다. */
internal object CanonToggleMetrics {
    val labelStyle = CanonTypography.label14
    val supportingStyle = CanonTypography.body14
    /** Checkbox control 한 변과 Switch 높이다. */
    val controlSize = CanonSpacing.spacing250
    val iconSize = CanonIcon.size14
    val switchWidth = CanonSpacing.spacing200 + CanonSpacing.spacing250
    val thumbSize = CanonSpacing.spacing200
    val thumbInset = CanonSpacing.spacing025
}

/**
 * Canon 컴포넌트 안에서 쓰는 Phosphor 아이콘이다.
 *
 * path 문자열은 `@phosphor-icons/react` 2.1.10(MIT)의 `dist/defs/Check.es.js`, `dist/defs/Minus.es.js`에 있는
 * bold weight의 `d` 값을 수정하지 않고 옮겼다. 라이선스는 `META-INF/phosphor/LICENSE.txt`다.
 * weight는 docs/foundations/icons.md의 규칙(컨트롤 안은 bold)을 따른다.
 */
internal object CanonPhosphorIcons {
    const val CHECK_BOLD = "M232.49,80.49l-128,128a12,12,0,0,1-17,0l-56-56a12,12,0,1,1,17-17L96,183,215.51,63.51a12,12,0,0,1,17,17Z"
    const val MINUS_BOLD = "M228,128a12,12,0,0,1-12,12H40a12,12,0,0,1,0-24H216A12,12,0,0,1,228,128Z"

    val Check: ImageVector by lazy { vector("CanonCheck", CHECK_BOLD) }
    val Minus: ImageVector by lazy { vector("CanonMinus", MINUS_BOLD) }

    private fun vector(name: String, pathData: String): ImageVector =
        ImageVector.Builder(name, defaultWidth = 256.dp, defaultHeight = 256.dp, viewportWidth = 256f, viewportHeight = 256f)
            .addPath(pathData = addPathNodes(pathData), fill = SolidColor(Color.Black))
            .build()
}

/**
 * control 행 아래의 description과 오류 문구가 탭을 소비해 선택을 바꾸지 않게 한다.
 *
 * 컴포넌트 전체는 하나의 접근성 node지만, 터치 영역은 React와 같이 control과 label 행뿐이다.
 */
internal fun Modifier.canonOutsideTouchArea(): Modifier = pointerInput(Unit) { detectTapGestures { } }
