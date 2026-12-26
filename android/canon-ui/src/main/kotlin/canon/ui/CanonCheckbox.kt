package canon.ui

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.sizeIn
import androidx.compose.foundation.selection.triStateToggleable
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicText
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.ColorFilter
import androidx.compose.ui.graphics.vector.rememberVectorPainter
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.error
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.state.ToggleableState
import androidx.compose.ui.unit.sp
import canon.tokens.CanonBorder
import canon.tokens.CanonSpacing
import canon.tokens.CanonTheme

/**
 * 보이는 텍스트 label과 함께 독립된 예/아니요 선택 하나를 기록하는 checkbox다.
 *
 * ### 언제 쓰나
 * - 약관 동의처럼 독립된 결정 하나다.
 * - 여러 항목을 선택할 수 있는 목록의 각 항목이다.
 * - 자식 일부만 선택된 "select all" 부모다([indeterminate]).
 *
 * ### 쓰지 않는 경우
 * - 선택지 하나만 고를 수 있다: `CanonRadioGroup`을 쓴다(Canon에 아직 없다).
 * - 설정이 즉시 적용된다: [CanonSwitch]를 쓴다.
 * - 액션을 실행하거나 이동한다: [CanonButton]을 쓴다.
 *
 * ### 제약
 * - 상태는 hoist한다: [checked]와 [onCheckedChange]를 넘긴다. Canon에는 초기값만 받는 형태가 없다.
 * - [label]은 비어 있으면 안 된다(debug check).
 * - [validation]이 invalid이면 오류 메시지는 비어 있으면 안 된다(debug check).
 * - [indeterminate]는 세 번째 값이 아니라 표시 상태다. 탭하면 `!checked`로 [onCheckedChange]를 호출한다. 그다음 [indeterminate]를 해제하고 자식을 갱신한다.
 * - 모바일 Checkbox에는 read-only 모드가 없다.
 *
 * ### 접근성
 * - checkbox role과 checked, unchecked, indeterminate 중 하나의 toggle state로 노출된다.
 * - [required]이면 state description이 "checked, Required"처럼 상태 뒤에 "Required"를 덧붙인다. 화면에는 필수 표시가 없다.
 * - [description]과 오류 메시지는 label 다음에 읽힌다. 오류는 error semantics로도 노출된다.
 * - 컴포넌트 전체가 하나의 접근성 node다. 터치 영역은 control과 label 행이고 높이는 최소 48dp다. description과 오류 메시지를 눌러도 선택은 바뀌지 않는다.
 *
 * ### 예시
 * ```kotlin
 * CanonCheckbox(checked = accepted, onCheckedChange = { accepted = it }, label = "Accept the terms", required = true)
 * ```
 *
 * @param checked 현재 선택이다.
 * @param onCheckedChange 사용자가 탭할 때 요청된 다음 값으로 호출된다.
 * @param label 보이는 label이다. 텍스트만 쓰며 비어 있으면 안 된다.
 * @param modifier checkbox 행에 적용할 modifier다.
 * @param enabled checkbox를 사용할 수 없게 하려면 `false`다. Canon `disabled` property를 뒤집은 값이다.
 * @param indeterminate 자식 항목 일부만 선택되었을 때 `true`다.
 * @param description 선택의 결과나 조건을 설명하는 텍스트다.
 * @param required 계속하기 전에 form이 이 항목의 선택을 요구할 때 `true`다. 보조 기술에 필수임을 알린다. Canon은 검증하지 않는다.
 * @param validation 검증 결과다. 기본값은 [CanonValidation.Valid]다.
 */
@Composable
fun CanonCheckbox(
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit,
    label: String,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    indeterminate: Boolean = false,
    description: String? = null,
    required: Boolean = false,
    validation: CanonValidation = CanonValidation.Valid,
) {
    canonDebugCheck(canonToggleProblems("CanonCheckbox", label, validation), rememberCanonDebuggable(), ::canonWarn)
    val interactionSource = remember { MutableInteractionSource() }
    val pressed by interactionSource.collectIsPressedAsState()
    val focused by interactionSource.collectIsFocusedAsState()
    val colors = CanonTheme.colors
    val selected = checked || indeterminate
    val palette = CanonCheckboxPalette.of(colors, selected, pressed, validation is CanonValidation.Invalid, disabled = !enabled)
    val density = LocalDensity.current
    // control과 아이콘은 label 글자처럼 글꼴 배율을 따라 커진다.
    val size = with(density) { CanonToggleMetrics.controlSize.value.sp.toDp() }
    val iconSize = with(density) { CanonToggleMetrics.iconSize.value.sp.toDp() }
    val radius = CanonTheme.radius.radiusSm
    val shape = RoundedCornerShape(radius)
    val state = if (indeterminate) ToggleableState.Indeterminate else ToggleableState(checked)

    Column(
        modifier = modifier
            .triStateToggleable(
                state = state,
                interactionSource = interactionSource,
                indication = null,
                enabled = enabled,
                role = Role.Checkbox,
                onClick = { onCheckedChange(!checked) },
            )
            .semantics {
                if (required) stateDescription = canonCheckboxStateDescription(checked, indeterminate)
                if (validation is CanonValidation.Invalid) error(validation.errorMessage)
            },
        verticalArrangement = Arrangement.spacedBy(CanonSpacing.spacing050),
    ) {
        // 행은 48dp 안에서 세로 가운데에 두고, React와 같이 control은 label 첫 줄 위쪽에 맞춘다.
        Box(Modifier.sizeIn(minHeight = CanonMinimumTouchTarget), contentAlignment = Alignment.CenterStart) {
            Row(horizontalArrangement = Arrangement.spacedBy(CanonSpacing.spacing100), verticalAlignment = Alignment.Top) {
                Box(
                    modifier = Modifier
                        .then(if (focused) Modifier.canonFocusRing(colors.borderFocus, radius) else Modifier)
                        .size(size)
                        .background(palette.background, shape)
                        .border(CanonBorder.widthDefault, palette.border, shape),
                    contentAlignment = Alignment.Center,
                ) {
                    if (selected) {
                        Image(
                            painter = rememberVectorPainter(if (indeterminate) CanonPhosphorIcons.Minus else CanonPhosphorIcons.Check),
                            contentDescription = null,
                            modifier = Modifier.size(iconSize),
                            colorFilter = ColorFilter.tint(palette.icon),
                        )
                    }
                }
                BasicText(label, style = CanonToggleMetrics.labelStyle.copy(color = palette.label))
            }
        }
        if (description != null) {
            BasicText(description, Modifier.canonOutsideTouchArea(), style = CanonToggleMetrics.supportingStyle.copy(color = colors.textHelper))
        }
        if (validation is CanonValidation.Invalid) {
            // 오류는 error semantics로 읽히므로 텍스트는 보조 기술에서 한 번 더 읽지 않는다.
            BasicText(
                validation.errorMessage,
                modifier = Modifier.canonOutsideTouchArea().clearAndSetSemantics {},
                style = CanonToggleMetrics.supportingStyle.copy(color = colors.statusNegativeEmphasis),
            )
        }
    }
}
