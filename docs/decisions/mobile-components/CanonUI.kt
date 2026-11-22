package canon.ui

import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.Stable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.painter.Painter
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions

/**
 * [CanonButton]의 시각적 강조다.
 *
 * variant는 색이 아니라 액션의 쓰임을 나타낸다. 정보, 긍정, 경고 상태를 보여 주려고
 * variant를 쓰지 않는다. 상태는 feedback 컴포넌트가 담당한다.
 */
enum class CanonButtonVariant {
    /** 화면의 대표 액션이다. 한 영역에 하나만 둔다. */
    Primary,
    /** 대표 액션보다 우선순위가 낮은 액션이다. 기본값이다. */
    Secondary,
    /** toolbar 액션처럼 배경 강조가 없는 액션이다. */
    Quiet,
    /** 삭제처럼 되돌리기 어려운 액션이다. */
    Destructive,
}

/**
 * [CanonIconButton]의 시각적 강조다.
 *
 * 아이콘만 있는 위험 액션은 잘못 누르기 쉬워서 `Destructive`가 없다. 위험 액션은
 * 보이는 label이 있는 [CanonButton]의 [CanonButtonVariant.Destructive]를 쓴다.
 */
enum class CanonIconButtonVariant {
    /** 화면의 대표 액션이다. 한 영역에 하나만 둔다. */
    Primary,
    /** 대표 액션보다 우선순위가 낮은 액션이다. 기본값이다. */
    Secondary,
    /** toolbar 액션처럼 배경 강조가 없는 액션이다. */
    Quiet,
}

/**
 * [CanonButton]이나 [CanonIconButton]의 밀도다.
 *
 * 크기는 최소 높이와 간격을 정한다. 높이는 글꼴 배율에 따라 커지고, 터치 영역은
 * 어떤 크기에서도 48 dp 아래로 내려가지 않는다. 모바일에는 `xs` 크기가 없다.
 */
enum class CanonButtonSize {
    /** 밀도 높은 도구 영역이다. 모바일 화면의 주 액션에는 쓰지 않는다. */
    Sm,
    /** 중간 크기다. */
    Md,
    /** 기본 크기다. */
    Lg,
}

/** [CanonIconButton]의 외곽선이다. */
enum class CanonIconButtonShape {
    /** 둥근 사각형이다. 기본값이다. */
    Square,
    /** 원이다. */
    Round,
}

/**
 * Canon field의 밀도다: [CanonSelect], [CanonTextField], [CanonTextArea], [CanonNumberField].
 *
 * 크기는 최소 높이와 간격을 정한다. 높이는 글꼴 배율에 따라 커지고, 터치 영역은
 * 48 dp 아래로 내려가지 않는다.
 */
enum class CanonFieldSize {
    /** 밀도 높은 레이아웃이다. */
    Sm,
    /** 기본 크기다. */
    Md,
    /** 눈에 띄어야 하는 field다. */
    Lg,
}

/**
 * Canon form control이 보여 주는 검증 결과다.
 *
 * 이 타입은 Canon property `invalid`와 `errorMessage`를 함께 담으므로, 오류 메시지 없는
 * invalid control은 표현할 수 없다. Canon은 값을 직접 검증하지 않는다. 값이 invalid인지는
 * 호출 코드가 정한다.
 *
 * ### 제약
 * - `errorMessage`는 값을 고치는 방법을 알려 주는 비어 있지 않은 메시지여야 한다.
 *   빈 메시지는 debug check에 실패한다.
 * - 시각적 강조나 경고에 [Invalid]를 쓰지 않는다.
 *
 * ### 예시
 * ```kotlin
 * CanonTextField(
 *     value = email, onValueChange = { email = it }, label = "Email",
 *     validation = if (email.isEmpty()) CanonValidation.Invalid("Enter your email.") else CanonValidation.Valid,
 * )
 * ```
 */
@Immutable
sealed interface CanonValidation {
    /** 값이 허용된다. 기본값이다. */
    data object Valid : CanonValidation

    /**
     * 값이 검증에 실패했다. control은 [errorMessage]를 보여 주고 invalid 상태를 보조 기술에 알린다.
     *
     * @property errorMessage 값을 고치는 방법이다. 비어 있으면 안 된다.
     */
    data class Invalid(val errorMessage: String) : CanonValidation
}

/**
 * 현재 화면에서 액션을 실행하고 보이는 텍스트 label을 가진 버튼이다.
 *
 * ### 언제 쓰나
 * - 지금 액션을 실행한다: 저장, 제출, 확인, 삭제.
 *
 * ### 쓰지 않는 경우
 * - 아이콘만 보인다: [CanonIconButton]을 쓴다.
 * - 다른 곳으로 이동한다: 버튼이 아니라 navigation link를 쓴다.
 * - 설정을 켜거나 끈다: [CanonSwitch]를 쓴다. 약관에 동의한다: [CanonCheckbox]를 쓴다.
 * - 상태를 보여 준다: feedback 컴포넌트를 쓴다.
 *
 * ### 제약
 * - [pending]이 `true`이거나 [enabled]가 `false`인 동안 [onClick]은 실행되지 않는다.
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
): Unit = TODO()

/**
 * 아이콘만 보여 주고 현재 화면에서 액션을 실행하는 버튼이다.
 *
 * ### 언제 쓰나
 * - 닫기나 더 보기처럼 아이콘만으로 뜻이 분명한 익숙한 액션이다.
 *
 * ### 쓰지 않는 경우
 * - 액션에 보이는 이름이 필요하다: [CanonButton]을 쓴다.
 * - 이동하거나 설정을 전환한다: navigation link나 [CanonSwitch]를 쓴다.
 *
 * ### 제약
 * - [contentDescription]은 필수 non-null 인자이며 비어 있으면 안 된다(debug check).
 * - [pending]이 `true`이거나 [enabled]가 `false`인 동안 [onClick]은 실행되지 않는다.
 *
 * ### 접근성
 * - [contentDescription]이 버튼의 유일한 이름이다. 액션을 쓴다. 예: "Close".
 * - 아이콘 자체는 보조 기술에서 숨겨진다.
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
): Unit = TODO()

/**
 * 보이는 텍스트 label과 함께 독립된 예/아니요 선택 하나를 기록하는 checkbox다.
 *
 * ### 언제 쓰나
 * - 약관 동의처럼 독립된 결정 하나다.
 * - 여러 항목을 선택할 수 있는 목록의 각 항목이다.
 * - 자식 일부만 선택된 "select all" 부모다([indeterminate]).
 *
 * ### 쓰지 않는 경우
 * - 선택지 하나만 고를 수 있다: [CanonRadioGroup]을 쓴다.
 * - 설정이 즉시 적용된다: [CanonSwitch]를 쓴다.
 * - 액션을 실행하거나 이동한다: [CanonButton]을 쓴다.
 *
 * ### 제약
 * - 상태는 hoist한다: [checked]와 [onCheckedChange]를 넘긴다. Canon에는 초기값만 받는 형태가 없다.
 * - [label]은 비어 있으면 안 된다(debug check).
 * - [indeterminate]는 세 번째 값이 아니라 표시 상태다. 탭하면 `!checked`로 [onCheckedChange]를 호출한다. 그다음 [indeterminate]를 해제하고 자식을 갱신한다.
 * - 모바일 Checkbox에는 read-only 모드가 없다.
 *
 * ### 접근성
 * - checkbox role과 checked, unchecked, indeterminate 중 하나의 toggle state로 노출된다.
 * - [description]과 오류 메시지는 label 다음에 읽힌다.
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
): Unit = TODO()

/**
 * 설정을 켜거나 끄고 변경을 즉시 적용하는 switch다.
 *
 * ### 언제 쓰나
 * - 저장 단계 없이 바로 적용되는 설정이다.
 *
 * ### 쓰지 않는 경우
 * - 동의, 필수 확인, 오류 메시지가 필요한 선택이다: [CanonCheckbox]를 쓴다.
 * - 여러 선택지 중 하나를 고른다: [CanonRadioGroup]이나 [CanonSelect]를 쓴다.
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
 * - [description]은 switch가 켜졌을 때 무엇이 바뀌는지 말한다. "on"이나 "off"를 반복하지 않는다.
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
): Unit = TODO()

/**
 * [CanonRadioGroup]의 선택지 하나다.
 *
 * ### 제약
 * - [value]는 `onValueChange`에 넘기는 안정적인 key다. 값은 group 안에서 고유해야 한다(debug check).
 * - [label]은 비어 있으면 안 된다(debug check).
 *
 * @property label 보이는 label이다. 텍스트만 쓰며 비어 있으면 안 된다.
 * @property value 이 선택지의 안정적인 key다. label이나 위치를 key로 쓰지 않는다.
 * @property description 이 선택지를 설명하는 텍스트다.
 * @property enabled 이 선택지만 사용할 수 없게 하려면 `false`다. Canon `disabled` property를 뒤집은 값이다.
 */
@Immutable
data class CanonRadioOption<T : Any>(
    val label: String,
    val value: T,
    val description: String? = null,
    val enabled: Boolean = true,
)

/** [CanonRadioGroup]의 레이아웃이다. */
enum class CanonRadioGroupOrientation {
    /** 선택지를 위에서 아래로 쌓는다. 기본값이다. */
    Vertical,
    /** 선택지가 들어가면 한 줄에 놓는다. 들어가지 않으면 group은 vertical로 되돌아간다. */
    Horizontal,
}

/**
 * 사용자가 정확히 하나를 고르는, 서로 배타적인 선택지의 group이다.
 *
 * ### 언제 쓰나
 * - 사용자가 나란히 비교해야 하는 몇 개의 선택지 중 하나를 고른다.
 *
 * ### 쓰지 않는 경우
 * - 선택지가 많거나 공간이 좁다: [CanonSelect]를 쓴다.
 * - 여러 선택지를 고를 수 있다: 각각 [CanonCheckbox]를 쓴다.
 * - 즉시 적용되는 on/off 설정이다: [CanonSwitch]를 쓴다.
 *
 * ### 제약
 * - [value]는 사용자가 고르기 전까지 `null`이다. [onValueChange]는 `null`을 받지 않는다. 사용자는 선택을 지울 수 없다.
 * - [options]는 비어 있으면 안 되고, 선택지 값은 고유해야 한다(debug checks).
 * - [label]은 비어 있으면 안 된다(debug check).
 * - 모바일 RadioGroup에는 read-only 모드가 없다.
 *
 * ### 접근성
 * - group은 [label]로 이름 붙은 selectable group이다. 각 선택지는 radio button role을 가진다.
 * - [orientation]은 레이아웃과 읽기 순서를 정한다. 큰 글꼴 배율처럼 선택지가 들어가지 않으면 horizontal은 vertical로 되돌아간다.
 *
 * ### 예시
 * ```kotlin
 * CanonRadioGroup(
 *     value = plan, onValueChange = { plan = it }, label = "Plan",
 *     options = listOf(CanonRadioOption("Free", Plan.Free), CanonRadioOption("Pro", Plan.Pro)),
 * )
 * ```
 *
 * @param value 선택된 선택지의 값이다. 고르기 전에는 `null`이다.
 * @param onValueChange 고른 선택지의 값으로 호출된다.
 * @param label 보이는 group label이다. 텍스트만 쓰며 비어 있으면 안 된다.
 * @param options 표시 순서대로 놓은 선택지다.
 * @param modifier group에 적용할 modifier다.
 * @param enabled 모든 선택지를 사용할 수 없게 하려면 `false`다. Canon `disabled` property를 뒤집은 값이다.
 * @param orientation 레이아웃이다. 기본값은 [CanonRadioGroupOrientation.Vertical]이다.
 * @param description 고르는 방법을 설명하는 텍스트다.
 * @param required form이 선택을 요구할 때 `true`다. 보조 기술에 필수임을 알린다. 화면에는 표시가 없다. Canon은 검증하지 않는다.
 * @param validation 검증 결과다. 기본값은 [CanonValidation.Valid]다.
 */
@Composable
fun <T : Any> CanonRadioGroup(
    value: T?,
    onValueChange: (T) -> Unit,
    label: String,
    options: List<CanonRadioOption<T>>,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    orientation: CanonRadioGroupOrientation = CanonRadioGroupOrientation.Vertical,
    description: String? = null,
    required: Boolean = false,
    validation: CanonValidation = CanonValidation.Valid,
): Unit = TODO()

/**
 * [CanonSelect]의 항목 하나다.
 *
 * ### 제약
 * - [id]는 `onValueChange`에 넘기는 안정적인 key이며 저장해도 안전하다. id는 Select 안에서 고유해야 한다(debug check).
 * - dropdown menu는 텍스트만 보여 주므로 [label]은 텍스트만 쓴다.
 *
 * @property label 보이는 항목 텍스트다. 비어 있으면 안 된다.
 * @property id 이 항목의 안정적인 key다. label이나 위치를 key로 쓰지 않는다.
 * @property enabled 이 항목만 사용할 수 없게 하려면 `false`다. Canon `disabled` property를 뒤집은 값이다.
 */
@Immutable
data class CanonSelectItem<K : Any>(
    val label: String,
    val id: K,
    val enabled: Boolean = true,
)

/**
 * dropdown menu로 보여 주는 고정 목록에서 사용자가 항목 하나를 고르는 form field다.
 *
 * ### 언제 쓰나
 * - 고정 목록에서 하나를 고른다. 특히 공간이 좁거나 radio button으로 쓰기에 목록이 길 때다.
 *
 * ### 쓰지 않는 경우
 * - 사용자가 값을 입력해야 한다: [CanonTextField]를 쓴다.
 * - 목록을 검색해야 한다: combo box를 쓴다(Canon에는 아직 없다).
 * - 여러 항목을 고를 수 있거나 항목이 이동을 일으킨다: Select는 둘 다 지원하지 않는다.
 * - 한눈에 비교해야 하는 몇 개의 선택지다: [CanonRadioGroup]을 쓴다.
 *
 * ### 제약
 * - [value]는 사용자가 고르기 전까지 `null`이고, 그동안 field는 [placeholder]를 보여 준다. [onValueChange]는 항목 id만 받는다.
 * - 항목 id는 고유해야 한다(debug check). [label]은 비어 있으면 안 된다(debug check).
 * - Select에는 어떤 플랫폼에서도 read-only 모드가 없다.
 *
 * ### 접근성
 * - [label]은 항상 보이며 field의 이름이다. [placeholder]는 label을 대신하지 않는다.
 * - field는 자신에 고정된 dropdown menu를 연다. 선택된 항목은 표시된다.
 *
 * ### 예시
 * ```kotlin
 * CanonSelect(
 *     value = fruit, onValueChange = { fruit = it }, label = "Fruit", placeholder = "Choose a fruit",
 *     items = listOf(CanonSelectItem("Apple", "apple"), CanonSelectItem("Orange", "orange", enabled = false)),
 * )
 * ```
 *
 * @param value 선택된 항목의 id다. 고르기 전에는 `null`이다.
 * @param onValueChange 고른 항목의 id로 호출된다.
 * @param label 보이는 field label이다. 비어 있으면 안 된다.
 * @param items 표시 순서대로 놓은 항목이다.
 * @param modifier field에 적용할 modifier다.
 * @param enabled field를 사용할 수 없게 하려면 `false`다. Canon `disabled` property를 뒤집은 값이다.
 * @param placeholder 아무것도 선택되지 않은 동안 보이는 텍스트다. label이 아니다.
 * @param description 선택을 돕는 텍스트다.
 * @param size 밀도다. 기본값은 [CanonFieldSize.Md]다.
 * @param required form이 선택을 요구할 때 `true`다. 보조 기술에 필수임을 알린다. 화면에는 표시가 없다. Canon은 검증하지 않는다.
 * @param validation 검증 결과다. 기본값은 [CanonValidation.Valid]다.
 */
@Composable
fun <K : Any> CanonSelect(
    value: K?,
    onValueChange: (K) -> Unit,
    label: String,
    items: List<CanonSelectItem<K>>,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    placeholder: String? = null,
    description: String? = null,
    size: CanonFieldSize = CanonFieldSize.Md,
    required: Boolean = false,
    validation: CanonValidation = CanonValidation.Valid,
): Unit = TODO()

/** [CanonTextField]가 받는 텍스트의 종류다. 키보드, 자동 수정, 보안 입력을 정한다. */
enum class CanonTextFieldType {
    /** 일반 텍스트다. 기본값이다. */
    Text,
    /** 검색어다. */
    Search,
    /** 이메일 주소다. */
    Email,
    /** 보안 입력으로 받는 비밀번호다. */
    Password,
    /** URL이다. */
    Url,
    /** 전화번호다. */
    Tel,
}

/**
 * 한 줄 텍스트를 위한 form field다.
 *
 * ### 언제 쓰나
 * - 이름, 이메일 주소, 검색어, 그 밖의 한 줄 텍스트다.
 *
 * ### 쓰지 않는 경우
 * - 여러 줄이다: [CanonTextArea]를 쓴다.
 * - 계산하거나 범위를 두거나 단계로 바꾸는 숫자다: [CanonNumberField]를 쓴다. 전화번호 같은 식별자는 [CanonTextFieldType.Tel]로 TextField에 둔다.
 * - 고정 목록에서 고른다: [CanonSelect]를 쓴다.
 * - prefix, suffix, 지우기 버튼, 비밀번호 보기: 지원하지 않는다. 이를 더하려고 field를 감싸지 않는다.
 *
 * ### 제약
 * - 상태는 hoist한다: [value]와 [onValueChange]를 넘긴다. Canon에는 초기값만 받는 형태가 없다.
 * - [readOnly]는 값을 보여 주고 사용자가 focus하고 선택할 수 있게 하지만 편집은 막는다. [onValueChange]는 호출되지 않는다.
 * - `keyboardOptions.keyboardType`이 `KeyboardType.Unspecified`이면 [type]이 키보드 종류를 정한다.
 * - [label]은 비어 있으면 안 된다(debug check).
 *
 * ### 접근성
 * - [label]이 field의 이름이다. [placeholder]는 label을 대신하지 않는다.
 * - [description]과 오류 메시지는 값 다음에 읽힌다.
 *
 * ### 예시
 * ```kotlin
 * CanonTextField(value = email, onValueChange = { email = it }, label = "Email", type = CanonTextFieldType.Email)
 * ```
 *
 * @param value 현재 텍스트다.
 * @param onValueChange 편집된 텍스트로 호출된다.
 * @param label 보이는 field label이다. 비어 있으면 안 된다.
 * @param modifier field에 적용할 modifier다.
 * @param enabled field를 사용할 수 없게 하려면 `false`다. Canon `disabled` property를 뒤집은 값이다.
 * @param readOnly 편집을 막고 값만 보여 주려면 `true`다.
 * @param type 텍스트의 종류다. 기본값은 [CanonTextFieldType.Text]다.
 * @param placeholder 비어 있는 동안 보이는 예시 텍스트다. label이나 안내문이 아니다.
 * @param description 입력 조건을 설명하는 텍스트다.
 * @param size 밀도다. 기본값은 [CanonFieldSize.Md]다.
 * @param required form이 값을 요구할 때 `true`다. 보조 기술에 필수임을 알린다. 화면에는 표시가 없다. Canon은 검증하지 않는다.
 * @param validation 검증 결과다. 기본값은 [CanonValidation.Valid]다.
 * @param keyboardOptions IME 액션, 대문자화, 자동 수정이다.
 * @param keyboardActions IME 액션의 처리기다.
 */
@Composable
fun CanonTextField(
    value: String,
    onValueChange: (String) -> Unit,
    label: String,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    readOnly: Boolean = false,
    type: CanonTextFieldType = CanonTextFieldType.Text,
    placeholder: String? = null,
    description: String? = null,
    size: CanonFieldSize = CanonFieldSize.Md,
    required: Boolean = false,
    validation: CanonValidation = CanonValidation.Valid,
    keyboardOptions: KeyboardOptions = KeyboardOptions.Default,
    keyboardActions: KeyboardActions = KeyboardActions.Default,
): Unit = TODO()

/**
 * 여러 줄의 자유 텍스트를 위한 form field다.
 *
 * ### 언제 쓰나
 * - 메시지, 메모, 설명, 그 밖에 줄바꿈이 필요한 텍스트다.
 *
 * ### 쓰지 않는 경우
 * - 한 줄이다: [CanonTextField]를 쓴다.
 * - 고정 목록에서 고른다: [CanonSelect]나 [CanonRadioGroup]을 쓴다.
 * - 서식 있는 텍스트, 글자 수 표시, Markdown 편집: 지원하지 않는다.
 *
 * ### 제약
 * - [rows]는 처음에 보이는 줄 수이며 양의 정수다(debug check). 입력 길이를 제한하지 않는다. 사용자가 입력하면 field가 커진다.
 * - 상태는 hoist한다: [value]와 [onValueChange]를 넘긴다. Canon에는 초기값만 받는 형태가 없다.
 * - [readOnly]는 값을 보여 주고 사용자가 focus하고 선택할 수 있게 하지만 편집은 막는다. [onValueChange]는 호출되지 않는다.
 *
 * ### 접근성
 * - [label]이 field의 이름이다. [placeholder]는 label을 대신하지 않는다.
 *
 * ### 예시
 * ```kotlin
 * CanonTextArea(value = message, onValueChange = { message = it }, label = "Message", rows = 4, required = true)
 * ```
 *
 * @param value 현재 텍스트다.
 * @param onValueChange 편집된 텍스트로 호출된다.
 * @param label 보이는 field label이다. 비어 있으면 안 된다.
 * @param modifier field에 적용할 modifier다.
 * @param enabled field를 사용할 수 없게 하려면 `false`다. Canon `disabled` property를 뒤집은 값이다.
 * @param readOnly 편집을 막고 값만 보여 주려면 `true`다.
 * @param rows 처음에 보이는 줄 수다. 기본값은 4다. 1 이상이어야 한다.
 * @param placeholder 비어 있는 동안 보이는 예시 텍스트다. label이 아니다.
 * @param description 입력 조건을 설명하는 텍스트다.
 * @param size 밀도다. 기본값은 [CanonFieldSize.Md]다.
 * @param required form이 값을 요구할 때 `true`다. 보조 기술에 필수임을 알린다. 화면에는 표시가 없다. Canon은 검증하지 않는다.
 * @param validation 검증 결과다. 기본값은 [CanonValidation.Valid]다.
 */
@Composable
fun CanonTextArea(
    value: String,
    onValueChange: (String) -> Unit,
    label: String,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    readOnly: Boolean = false,
    rows: Int = 4,
    placeholder: String? = null,
    description: String? = null,
    size: CanonFieldSize = CanonFieldSize.Md,
    required: Boolean = false,
    validation: CanonValidation = CanonValidation.Valid,
): Unit = TODO()

/**
 * [CanonNumberField]의 locale을 따르는 표시 규칙이다. Canon은 현재 locale로 format한다.
 *
 * 값에 통화, 퍼센트, 단위 문자열을 덧붙이는 대신 이것을 쓴다.
 */
@Immutable
sealed interface CanonNumberFormat {
    /**
     * 일반 십진수다.
     *
     * @property minimumFractionDigits 소수점 뒤 자릿수의 최솟값이다.
     * @property maximumFractionDigits 소수점 뒤 자릿수의 최댓값이다.
     */
    data class Decimal(val minimumFractionDigits: Int = 0, val maximumFractionDigits: Int = 3) : CanonNumberFormat

    /**
     * `0.25`를 25%로 표시하는 퍼센트다.
     *
     * @property maximumFractionDigits 소수점 뒤 자릿수의 최댓값이다.
     */
    data class Percent(val maximumFractionDigits: Int = 0) : CanonNumberFormat

    /**
     * 통화 금액이다.
     *
     * @property currencyCode ISO 4217 코드다. 예: "USD".
     */
    data class Currency(val currencyCode: String) : CanonNumberFormat
}

/**
 * 계산하거나 범위를 두거나 단계로 바꾸는 숫자를 위한 form field다. 증가 버튼과 감소 버튼이 있다.
 *
 * ### 언제 쓰나
 * - 범위나 단계가 필요한 수량, 금액, 비율이다.
 *
 * ### 쓰지 않는 경우
 * - 전화번호, 우편번호, 카드 번호처럼 숫자로 된 식별자다: [CanonTextField]를 쓴다.
 * - 연속 범위를 포인터로 빠르게 조정한다: slider를 쓴다(Canon에는 아직 없다).
 *
 * ### 제약
 * - 빈 값은 `0`이 아니라 `null`이다.
 * - [minValue], [maxValue], [step], [value]는 유한해야 한다. [step]은 양수여야 한다. [minValue]는 [maxValue]를 넘으면 안 된다(debug checks).
 * - 사용자가 편집을 마치면 Canon은 값을 범위 안으로 제한하고 [step]에 맞춘다.
 * - 통화, 퍼센트, 단위는 값에 문자열을 덧붙이지 말고 [format]으로 보여 준다.
 * - [readOnly]는 값을 보여 주고 사용자가 focus하고 선택할 수 있게 하지만 편집은 막는다. [onValueChange]는 호출되지 않는다.
 *
 * ### 접근성
 * - 증가 버튼과 감소 버튼에는 각자 이름이 있고, field는 label과 함께 값을 노출한다.
 *
 * ### 예시
 * ```kotlin
 * CanonNumberField(
 *     value = budget, onValueChange = { budget = it }, label = "Budget",
 *     minValue = 0.0, maxValue = 10_000.0, step = 100.0, format = CanonNumberFormat.Currency("USD"),
 * )
 * ```
 *
 * @param value 현재 숫자다. 비어 있으면 `null`이다.
 * @param onValueChange 확정된 숫자로 호출된다. 사용자가 field를 비우면 `null`로 호출된다.
 * @param label 보이는 field label이다. 비어 있으면 안 된다.
 * @param modifier field에 적용할 modifier다.
 * @param enabled field를 사용할 수 없게 하려면 `false`다. Canon `disabled` property를 뒤집은 값이다.
 * @param readOnly 편집을 막고 값만 보여 주려면 `true`다.
 * @param minValue 허용하는 가장 작은 값이다. 하한이 없으면 `null`이다.
 * @param maxValue 허용하는 가장 큰 값이다. 상한이 없으면 `null`이다.
 * @param step 버튼의 증감 단위다. `null`이면 맞춤 없이 1이다.
 * @param format 표시 규칙이다. 기본값은 [CanonNumberFormat.Decimal]이다.
 * @param description 입력 조건을 설명하는 텍스트다.
 * @param size 밀도다. 기본값은 [CanonFieldSize.Md]다.
 * @param required form이 값을 요구할 때 `true`다. 보조 기술에 필수임을 알린다. 화면에는 표시가 없다. Canon은 검증하지 않는다.
 * @param validation 검증 결과다. 기본값은 [CanonValidation.Valid]다.
 */
@Composable
fun CanonNumberField(
    value: Double?,
    onValueChange: (Double?) -> Unit,
    label: String,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    readOnly: Boolean = false,
    minValue: Double? = null,
    maxValue: Double? = null,
    step: Double? = null,
    format: CanonNumberFormat = CanonNumberFormat.Decimal(),
    description: String? = null,
    size: CanonFieldSize = CanonFieldSize.Md,
    required: Boolean = false,
    validation: CanonValidation = CanonValidation.Valid,
): Unit = TODO()

/**
 * [CanonDialog]의 `footer` slot의 scope다. 이 scope만 [CanonDialogClose]를 만들 수 있다.
 */
@Stable
sealed interface CanonDialogScope {
    /** `onOpenChange`를 `false`로 호출해 dialog를 닫는다. */
    fun close()
}

internal class CanonDialogScopeImpl(private val onClose: () -> Unit) : CanonDialogScope {
    override fun close() = onClose()
}

/**
 * Canon dialog의 내용이다: 제목, 설명, 선택적 본문, footer 액션을 가진 modal surface이며,
 * [open]이 `true`인 동안 전체 화면 위의 별도 window에 표시된다.
 *
 * ### 언제 쓰나
 * - 사용자가 화면으로 돌아가기 전에 끝내야 하고, 풍부한 내용이나 사용자 지정 액션이 필요한 작업이나 결정이다.
 *
 * ### 쓰지 않는 경우
 * - 텍스트 버튼만 있는 짧은 메시지다: 이 dialog가 아니라 AlertDialog를 쓴다(Canon에는 아직 없다).
 * - 사용자가 끌어서 치우거나 일부만 드러낼 수 있는 내용이다: bottom sheet는 별도의 향후 컴포넌트다.
 *
 * ### 제약
 * - 상태는 hoist한다: [open]과 [onOpenChange]를 넘긴다. Canon은 [onOpenChange]를 `false`로만 호출한다. dialog는 호출 코드의 액션에서 연다.
 * - [title]과 [description]은 필수이며 비어 있으면 안 된다.
 * - 닫기만 하는 액션은 [CanonDialogClose]로 [footer]에 둔다. footer 레이아웃은 Button variant를 대신 고르지 않는다.
 * - [closeOnBackPress]와 [closeOnInteractOutside]가 모두 `false`이면 dialog에 보이는 닫기 액션이 있어야 한다.
 *
 * ### 접근성
 * - dialog는 modal이다. 열려 있는 동안 보조 기술은 dialog의 내용만 읽는다.
 * - [title]은 pane title로 안내되고 [description]이 함께 읽힌다.
 * - [closeIconContentDescription]은 위쪽 닫기 아이콘 버튼의 이름이다. `null`이면 그 버튼을 숨긴다.
 *
 * ### 예시
 * ```kotlin
 * CanonButton(onClick = { open = true }, label = "Delete")
 * CanonDialog(
 *     open = open, onOpenChange = { open = it },
 *     title = "Delete document?", description = "This action cannot be undone.",
 * ) {
 *     CanonDialogClose("Cancel")
 *     CanonButton(onClick = { delete(); close() }, label = "Delete", variant = CanonButtonVariant.Destructive)
 * }
 * ```
 *
 * @param open dialog가 열려 있는지다.
 * @param onOpenChange dialog가 스스로 닫힐 때 `false`로 호출된다.
 * @param title 보이는 dialog 이름이다. 비어 있으면 안 된다.
 * @param description 목적이나 결과를 설명하는 보이는 텍스트다. 비어 있으면 안 된다.
 * @param modifier dialog surface에 적용할 modifier다.
 * @param closeOnInteractOutside 사용자가 scrim을 탭할 때 닫으려면 `true`다. 기본값은 `false`다.
 * @param closeOnBackPress 시스템 뒤로 가기로 닫으려면 `true`다. 기본값은 `true`다. 확인된 제품 요구가 있을 때만 `false`로 둔다.
 * @param closeIconContentDescription 위쪽 end에 있는 닫기 아이콘 버튼의 이름이다. 예: "Close". 아이콘 버튼이 없으면 `null`이다.
 * @param body 주요한 풍부한 내용이다. 없으면 `null`이다.
 * @param footer [CanonDialogClose]와 [CanonButton] 같은 액션이다.
 */
@Composable
fun CanonDialog(
    open: Boolean,
    onOpenChange: (Boolean) -> Unit,
    title: String,
    description: String,
    modifier: Modifier = Modifier,
    closeOnInteractOutside: Boolean = false,
    closeOnBackPress: Boolean = true,
    closeIconContentDescription: String? = null,
    body: (@Composable () -> Unit)? = null,
    footer: @Composable CanonDialogScope.() -> Unit,
): Unit = TODO()

/**
 * 감싸고 있는 [CanonDialog]를 닫는 footer 버튼이다.
 *
 * ### 제약
 * - [CanonDialog]의 `footer` 안에서 [CanonDialogScope]를 통해서만 쓸 수 있다.
 * - 작업을 실행한 뒤 닫으려면 [CanonButton]을 쓰고 [CanonDialogScope.close]를 호출한다.
 *
 * ### 예시
 * ```kotlin
 * CanonDialogClose("Done")
 * ```
 *
 * @param label 보이는 액션 이름이다. 예: "Cancel", "Done". 비어 있으면 안 된다.
 * @param modifier 버튼에 적용할 modifier다.
 */
@Composable
fun CanonDialogScope.CanonDialogClose(
    label: String,
    modifier: Modifier = Modifier,
): Unit = TODO()
