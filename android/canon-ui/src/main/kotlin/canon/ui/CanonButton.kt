package canon.ui

import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.text.BasicText
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.ColorFilter
import androidx.compose.ui.graphics.painter.Painter
import androidx.compose.ui.text.style.TextAlign

/**
 * 현재 화면에서 액션을 실행하고 보이는 텍스트 label을 가진 버튼이다.
 *
 * ### 언제 쓰나
 * - 지금 액션을 실행한다: 저장, 제출, 확인, 삭제.
 *
 * ### 쓰지 않는 경우
 * - 아이콘만 보인다: [CanonIconButton]을 쓴다.
 * - 다른 곳으로 이동한다: 버튼이 아니라 navigation link를 쓴다.
 * - 설정을 켜거나 끈다: `CanonSwitch`를 쓴다. 약관에 동의한다: `CanonCheckbox`를 쓴다. 두 컴포넌트는 Canon에 아직 없다.
 * - 상태를 보여 준다: feedback 컴포넌트를 쓴다(Canon에는 아직 없다).
 *
 * ### 제약
 * - [pending]이 `true`이거나 [enabled]가 `false`인 동안 [onClick]은 실행되지 않는다.
 * - [label]은 비어 있으면 안 된다(debug check).
 * - [pending]이 `true`이면 [pendingLabel]은 비어 있으면 안 된다(debug check).
 * - 아이콘은 장식이다. 액션 이름은 [label]이 나타낸다.
 *
 * ### 접근성
 * - [label]이 accessible name이다. 중복된 `contentDescription`을 붙이지 않는다.
 * - pending 동안 버튼은 label과 focus를 유지하고 [pendingLabel]을 state description으로 노출한다.
 * - 터치 영역은 모든 크기에서 최소 48 × 48 dp다.
 *
 * ### 예시
 * ```kotlin
 * CanonButton(onClick = { save() }, label = "Save changes", variant = CanonButtonVariant.Primary)
 * CanonButton(onClick = { delete() }, label = "Delete", variant = CanonButtonVariant.Destructive, pending = isDeleting)
 * ```
 *
 * @param onClick 사용자가 버튼을 탭할 때 실행할 액션이다.
 * @param label 보이는 액션 이름이다. 예: "Save changes". 비어 있으면 안 된다.
 * @param modifier 버튼에 적용할 modifier다.
 * @param enabled 버튼을 사용할 수 없게 하려면 `false`다. Canon `disabled` property를 뒤집은 값이다.
 * @param variant 액션의 강조다. 기본값은 [CanonButtonVariant.Secondary]다.
 * @param size 밀도다. 기본값은 [CanonButtonSize.Lg]다.
 * @param leadingIcon label 앞의 장식 아이콘이다. 아이콘이 없으면 `null`이다.
 * @param trailingIcon label 뒤의 장식 아이콘이다. 아이콘이 없으면 `null`이다.
 * @param pending 액션의 비동기 작업이 실행되는 동안 `true`다. [onClick]을 막고 진행 상태를 보여 준다.
 * @param pendingLabel 보조 기술이 읽는 진행 상태 이름이다. 기본값은 "Loading"이다. 영어가 아닌 앱에서는 번역한다.
 */
@Composable
fun CanonButton(
    onClick: () -> Unit,
    label: String,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    variant: CanonButtonVariant = CanonButtonVariant.Secondary,
    size: CanonButtonSize = CanonButtonSize.Lg,
    leadingIcon: Painter? = null,
    trailingIcon: Painter? = null,
    pending: Boolean = false,
    pendingLabel: String = "Loading",
) {
    canonDebugCheck(canonButtonProblems(label, null, pending, pendingLabel), rememberCanonDebuggable(), ::canonWarn)
    CanonButtonChrome(
        onClick = onClick,
        modifier = modifier,
        enabled = enabled,
        variant = variant,
        size = size,
        iconShape = null,
        pending = pending,
        pendingLabel = pendingLabel,
        contentDescription = null,
    ) { iconSize, color, textStyle ->
        if (leadingIcon != null) {
            Image(leadingIcon, contentDescription = null, modifier = Modifier.size(iconSize), colorFilter = ColorFilter.tint(color))
        }
        BasicText(label, style = textStyle.copy(color = color, textAlign = TextAlign.Center))
        if (trailingIcon != null) {
            Image(trailingIcon, contentDescription = null, modifier = Modifier.size(iconSize), colorFilter = ColorFilter.tint(color))
        }
    }
}

/**
 * 아이콘만 보여 주고 현재 화면에서 액션을 실행하는 버튼이다.
 *
 * ### 언제 쓰나
 * - 닫기나 더 보기처럼 아이콘만으로 뜻이 분명한 익숙한 액션이다.
 *
 * ### 쓰지 않는 경우
 * - 액션에 보이는 이름이 필요하다: [CanonButton]을 쓴다.
 * - 이동하거나 설정을 전환한다: navigation link나 `CanonSwitch`를 쓴다(`CanonSwitch`는 Canon에 아직 없다).
 *
 * ### 제약
 * - [contentDescription]은 필수 non-null 인자이며 비어 있으면 안 된다(debug check).
 * - [pending]이 `true`이면 [pendingLabel]은 비어 있으면 안 된다(debug check).
 * - [pending]이 `true`이거나 [enabled]가 `false`인 동안 [onClick]은 실행되지 않는다.
 *
 * ### 접근성
 * - [contentDescription]이 버튼의 유일한 이름이다. 액션을 쓴다. 예: "Close".
 * - 아이콘 자체는 보조 기술에서 숨겨진다.
 * - pending 동안 버튼은 이름과 focus를 유지하고 [pendingLabel]을 state description으로 노출한다.
 * - 터치 영역은 모든 크기에서 최소 48 × 48 dp다.
 *
 * ### 예시
 * ```kotlin
 * CanonIconButton(onClick = { dismiss() }, icon = painterResource(R.drawable.ic_x), contentDescription = "Close")
 * ```
 *
 * @param onClick 사용자가 버튼을 탭할 때 실행할 액션이다.
 * @param icon 장식 아이콘이다. 크기와 색은 Canon이 정한다.
 * @param contentDescription 보조 기술이 읽는 액션 이름이다. 필수이며 비어 있으면 안 된다.
 * @param modifier 버튼에 적용할 modifier다.
 * @param enabled 버튼을 사용할 수 없게 하려면 `false`다. Canon `disabled` property를 뒤집은 값이다.
 * @param variant 액션의 강조다. 기본값은 [CanonIconButtonVariant.Secondary]다.
 * @param shape 외곽선이다. 기본값은 [CanonIconButtonShape.Square]다.
 * @param size 밀도다. 기본값은 [CanonButtonSize.Lg]다.
 * @param pending 액션의 비동기 작업이 실행되는 동안 `true`다. [onClick]을 막고 진행 상태를 보여 준다.
 * @param pendingLabel 보조 기술이 읽는 진행 상태 이름이다. 기본값은 "Loading"이다.
 */
@Composable
fun CanonIconButton(
    onClick: () -> Unit,
    icon: Painter,
    contentDescription: String,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    variant: CanonIconButtonVariant = CanonIconButtonVariant.Secondary,
    shape: CanonIconButtonShape = CanonIconButtonShape.Square,
    size: CanonButtonSize = CanonButtonSize.Lg,
    pending: Boolean = false,
    pendingLabel: String = "Loading",
) {
    canonDebugCheck(canonButtonProblems(null, contentDescription, pending, pendingLabel), rememberCanonDebuggable(), ::canonWarn)
    CanonButtonChrome(
        onClick = onClick,
        modifier = modifier,
        enabled = enabled,
        variant = variant.buttonVariant,
        size = size,
        iconShape = shape,
        pending = pending,
        pendingLabel = pendingLabel,
        contentDescription = contentDescription,
    ) { iconSize, color, _ ->
        Image(icon, contentDescription = null, modifier = Modifier.size(iconSize), colorFilter = ColorFilter.tint(color))
    }
}
