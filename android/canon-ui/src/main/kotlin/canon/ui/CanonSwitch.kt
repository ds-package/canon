package canon.ui

import android.provider.Settings
import androidx.compose.animation.core.EaseOut
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.snap
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.sizeIn
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicText
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.sp
import canon.tokens.CanonShadow
import canon.tokens.CanonSpacing
import canon.tokens.CanonTheme
import canon.tokens.canonShadow

/**
 * 설정을 켜거나 끄고 변경을 즉시 적용하는 switch다.
 *
 * ### 언제 쓰나
 * - 저장 단계 없이 바로 적용되는 설정이다.
 *
 * ### 쓰지 않는 경우
 * - 동의, 필수 확인, 오류 메시지가 필요한 선택이다: [CanonCheckbox]를 쓴다.
 * - 여러 선택지 중 하나를 고른다: `CanonRadioGroup`이나 `CanonSelect`를 쓴다(Canon에 아직 없다).
 * - 액션을 실행한다: [CanonButton]을 쓴다.
 *
 * ### 제약
 * - 상태는 hoist한다: [checked]와 [onCheckedChange]를 넘긴다. Canon에는 초기값만 받는 형태가 없다.
 * - [label]은 비어 있으면 안 된다(debug check).
 * - Switch에는 `required`, 검증, read-only 모드가 없다.
 * - [enabled]가 `false`이면 그 이유를 가까운 텍스트로 설명한다.
 *
 * ### 접근성
 * - switch role로 노출된다. [label]이 accessible name이다.
 * - [description]은 switch가 켜졌을 때 무엇이 바뀌는지 말한다. "on"이나 "off"를 반복하지 않는다. label 다음에 읽힌다.
 * - 컴포넌트 전체가 하나의 접근성 node다. 터치 영역은 switch와 label 행이고 높이는 최소 48dp다. description을 눌러도 상태는 바뀌지 않는다.
 *
 * ### 예시
 * ```kotlin
 * CanonSwitch(
 *     checked = notificationsOn, onCheckedChange = { notificationsOn = it }, label = "Notifications",
 *     description = "Get a push notification for new messages.",
 * )
 * ```
 *
 * @param checked 현재 상태다.
 * @param onCheckedChange 사용자가 탭할 때 요청된 다음 값으로 호출된다.
 * @param label 보이는 label이다. 텍스트만 쓰며 비어 있으면 안 된다.
 * @param modifier switch 행에 적용할 modifier다.
 * @param enabled switch를 사용할 수 없게 하려면 `false`다. Canon `disabled` property를 뒤집은 값이다.
 * @param description 설정을 켠 결과를 설명하는 텍스트다.
 */
@Composable
fun CanonSwitch(
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit,
    label: String,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    description: String? = null,
) {
    canonDebugCheck(canonToggleProblems("CanonSwitch", label, CanonValidation.Valid), rememberCanonDebuggable(), ::canonWarn)
    val interactionSource = remember { MutableInteractionSource() }
    val pressed by interactionSource.collectIsPressedAsState()
    val focused by interactionSource.collectIsFocusedAsState()
    val colors = CanonTheme.colors
    val palette = CanonSwitchPalette.of(colors, checked, pressed, disabled = !enabled)
    val density = LocalDensity.current
    val scale = { value: androidx.compose.ui.unit.Dp -> with(density) { value.value.sp.toDp() } }
    val height = scale(CanonToggleMetrics.controlSize)
    val width = scale(CanonToggleMetrics.switchWidth)
    val thumb = scale(CanonToggleMetrics.thumbSize)
    val inset = scale(CanonToggleMetrics.thumbInset)
    val context = LocalContext.current
    val reduceMotion = remember(context) {
        Settings.Global.getFloat(context.contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f) == 0f
    }
    // React와 같이 120ms ease-out으로 thumb을 옮기고, 애니메이션 제거 설정에서는 바로 옮긴다.
    val offset by animateDpAsState(
        targetValue = if (checked) width - thumb - inset * 2 else androidx.compose.ui.unit.Dp(0f),
        animationSpec = if (reduceMotion) snap() else tween(durationMillis = 120, easing = EaseOut),
        label = "CanonSwitchThumb",
    )

    Column(
        modifier = modifier
            .toggleable(
                value = checked,
                interactionSource = interactionSource,
                indication = null,
                enabled = enabled,
                role = Role.Switch,
                onValueChange = onCheckedChange,
            ),
        verticalArrangement = Arrangement.spacedBy(CanonSpacing.spacing050),
    ) {
        Row(
            modifier = Modifier.sizeIn(minHeight = CanonMinimumTouchTarget),
            horizontalArrangement = Arrangement.spacedBy(CanonSpacing.spacing100),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(
                modifier = Modifier
                    .then(if (focused) Modifier.canonFocusRing(colors.borderFocus, height / 2) else Modifier)
                    .size(width, height)
                    .background(palette.track, RoundedCornerShape(CanonTheme.radius.radiusFull))
                    .padding(inset),
            ) {
                Box(
                    Modifier
                        .offset(x = offset)
                        .size(thumb)
                        .canonShadow(CanonShadow.shadowSm, CircleShape)
                        .background(palette.thumb, CircleShape),
                )
            }
            BasicText(label, style = CanonToggleMetrics.labelStyle.copy(color = palette.label))
        }
        if (description != null) {
            BasicText(description, Modifier.canonOutsideTouchArea(), style = CanonToggleMetrics.supportingStyle.copy(color = colors.textHelper))
        }
    }
}
