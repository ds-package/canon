package canon.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.sizeIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicText
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.error
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import canon.tokens.CanonBorder
import canon.tokens.CanonColors
import canon.tokens.CanonControl
import canon.tokens.CanonRadius
import canon.tokens.CanonSpacing
import canon.tokens.CanonTheme
import canon.tokens.CanonTypography

/**
 * 한 줄 텍스트를 위한 form field다.
 *
 * ### 언제 쓰나
 * - 이름, 이메일 주소, 검색어, 그 밖의 한 줄 텍스트다.
 *
 * ### 쓰지 않는 경우
 * - 여러 줄이다: `CanonTextArea`를 쓴다(Canon에 아직 없다).
 * - 계산하거나 범위를 두거나 단계로 바꾸는 숫자다: `CanonNumberField`를 쓴다(Canon에 아직 없다). 전화번호 같은 식별자는 [CanonTextFieldType.Tel]로 TextField에 둔다.
 * - 고정 목록에서 고른다: `CanonSelect`를 쓴다(Canon에 아직 없다).
 * - prefix, suffix, 지우기 버튼, 비밀번호 보기: 지원하지 않는다. 이를 더하려고 field를 감싸지 않는다.
 *
 * ### 제약
 * - 상태는 hoist한다: [value]와 [onValueChange]를 넘긴다. Canon에는 초기값만 받는 형태가 없다.
 * - [readOnly]는 값을 보여 주고 사용자가 focus하고 선택할 수 있게 하지만 편집은 막는다. [onValueChange]는 호출되지 않는다.
 * - [type]이 keyboard, 자동 수정, 대문자화, 보안 입력, 검색 IME 액션을 정한다. [keyboardOptions]에서 지정하지 않은(`Unspecified`, `null`) 값만 [type]으로 채운다.
 * - focus는 [modifier]에 `Modifier.focusRequester`를 붙여 옮긴다.
 * - [label]은 비어 있으면 안 된다(debug check).
 * - [validation]이 invalid이면 오류 메시지는 비어 있으면 안 된다(debug check).
 *
 * ### 접근성
 * - [label]이 field의 이름이다. [placeholder]는 label을 대신하지 않는다.
 * - [required]이면 이름 끝에 "Required"를 덧붙인다("Email, Required"). 화면에는 필수 표시가 없다.
 * - [description]과 오류 메시지는 값 다음에 읽힌다. 오류는 error semantics로도 노출된다.
 * - label을 탭해도 field에 focus가 간다. 입력 상자의 터치 영역은 최소 48dp 높이다. description과 오류 메시지를 눌러도 focus는 가지 않는다.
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
) {
    canonDebugCheck(canonToggleProblems("CanonTextField", label, validation), rememberCanonDebuggable(), ::canonWarn)
    val interactionSource = remember { MutableInteractionSource() }
    val focused by interactionSource.collectIsFocusedAsState()
    val colors = CanonTheme.colors
    val invalid = validation is CanonValidation.Invalid
    val palette = CanonFieldPalette.of(colors, focused = focused && !readOnly, invalid = invalid, disabled = !enabled, readOnly = readOnly)
    val metrics = CanonFieldMetrics.of(size)
    val density = LocalDensity.current
    // 입력 상자의 최소 높이는 글자처럼 글꼴 배율을 따라 커진다.
    val height = with(density) { metrics.height.value.sp.toDp() }
    val radius = metrics.cornerRadius(size, CanonTheme.radius)
    val shape = RoundedCornerShape(radius)

    val name = canonFieldAccessibilityLabel(label, required)
    // modifier는 컴포넌트 전체에 붙인다. focusRequester는 안의 입력(첫 focus 대상)으로 전달된다.
    Column(modifier = modifier, verticalArrangement = Arrangement.spacedBy(CanonSpacing.spacing050)) {
        BasicTextField(
            value = value,
            onValueChange = onValueChange,
            modifier = Modifier.semantics { if (validation is CanonValidation.Invalid) error(validation.errorMessage) },
            enabled = enabled,
            readOnly = readOnly,
            textStyle = metrics.textStyle.copy(color = palette.text),
            keyboardOptions = canonKeyboardOptions(type, keyboardOptions),
            keyboardActions = keyboardActions,
            singleLine = true,
            visualTransformation = if (type == CanonTextFieldType.Password) PasswordVisualTransformation() else VisualTransformation.None,
            interactionSource = interactionSource,
            cursorBrush = SolidColor(colors.textDefault),
            decorationBox = { innerTextField ->
                // label과 입력 상자는 입력의 터치 영역이라 label을 탭해도 focus가 간다.
                Column(verticalArrangement = Arrangement.spacedBy(CanonSpacing.spacing050)) {
                    BasicText(
                        label,
                        modifier = Modifier.semantics { contentDescription = name },
                        style = CanonFieldMetrics.labelStyle.copy(color = colors.textDefault),
                    )
                    Box(Modifier.fillMaxWidth().sizeIn(minHeight = CanonMinimumTouchTarget), contentAlignment = Alignment.CenterStart) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .then(if (palette.showsFocusOutline) Modifier.canonFocusRing(colors.borderFocus, radius) else Modifier)
                                .heightIn(min = height)
                                .background(palette.background, shape)
                                .border(CanonBorder.widthDefault, palette.border, shape)
                                .padding(horizontal = metrics.horizontalPadding),
                            contentAlignment = Alignment.CenterStart,
                        ) {
                            if (value.isEmpty() && placeholder != null) {
                                BasicText(placeholder, style = metrics.textStyle.copy(color = palette.placeholder))
                            }
                            innerTextField()
                        }
                    }
                    // description은 입력 밖에 그리므로, 입력 node가 값 다음에 읽도록 같은 문장을 보이지 않게 둔다.
                    if (description != null) {
                        Box(Modifier.size(0.dp).semantics { contentDescription = description })
                    }
                }
            },
        )
        // React와 같이 description과 오류 문구는 입력의 터치 영역 밖이다. 눌러도 focus가 가지 않는다.
        if (description != null) {
            BasicText(description, Modifier.clearAndSetSemantics {}, style = CanonToggleMetrics.supportingStyle.copy(color = colors.textHelper))
        }
        if (validation is CanonValidation.Invalid) {
            // 오류는 입력의 error semantics로 읽힌다.
            BasicText(
                validation.errorMessage,
                modifier = Modifier.clearAndSetSemantics {},
                style = CanonToggleMetrics.supportingStyle.copy(color = colors.statusNegativeEmphasis),
            )
        }
    }
}

/** field 한 상태의 색이다. 고르는 규칙은 React `styles.css`의 TextField와 같다. */
@Immutable
internal data class CanonFieldPalette(
    val background: Color,
    val border: Color,
    val text: Color,
    val placeholder: Color,
    val showsFocusOutline: Boolean,
) {
    companion object {
        fun of(colors: CanonColors, focused: Boolean, invalid: Boolean, disabled: Boolean, readOnly: Boolean): CanonFieldPalette {
            if (disabled) return CanonFieldPalette(colors.controlDisabled, colors.borderDisabled, colors.textDisabled, colors.textDisabled, false)
            // React에서 invalid 테두리는 focus 테두리보다 뒤에 선언되어 focus 중에도 남는다.
            val border = if (invalid) colors.statusNegativeDefault else if (focused) colors.borderFocus else colors.borderDefault
            return CanonFieldPalette(
                background = if (readOnly) colors.surfaceTinted else colors.surfaceDefault,
                border = border,
                text = colors.textDefault,
                placeholder = colors.textPlaceholder,
                showsFocusOutline = focused,
            )
        }
    }
}

/** size별 치수다. 값은 React `styles.css`의 TextField size와 같은 토큰이다. */
@Immutable
internal data class CanonFieldMetrics(val height: Dp, val horizontalPadding: Dp, val textStyle: TextStyle) {
    fun cornerRadius(size: CanonFieldSize, radius: CanonRadius): Dp = when (size) {
        CanonFieldSize.Sm -> radius.radiusMd
        CanonFieldSize.Md -> radius.radiusLg
        CanonFieldSize.Lg -> radius.radius2xl
    }

    companion object {
        val labelStyle: TextStyle = CanonTypography.label14Semibold

        fun of(size: CanonFieldSize): CanonFieldMetrics = when (size) {
            CanonFieldSize.Sm -> CanonFieldMetrics(CanonControl.heightSm, CanonSpacing.spacing100, CanonTypography.label13)
            CanonFieldSize.Md -> CanonFieldMetrics(CanonControl.heightMd, CanonSpacing.spacing150, CanonTypography.label14)
            CanonFieldSize.Lg -> CanonFieldMetrics(CanonControl.heightLg, CanonSpacing.spacing200, CanonTypography.label16)
        }
    }
}

/** field의 접근성 이름이다. 필수이면 이름 끝에 고정 문구를 덧붙인다. */
internal fun canonFieldAccessibilityLabel(label: String, required: Boolean): String =
    if (required) "$label, $CanonRequiredPhrase" else label

/** [type]이 정하는 입력 특성이다(docs/decisions/mobile-components.md의 TextField 절). */
internal fun canonTypeKeyboardOptions(type: CanonTextFieldType): KeyboardOptions = when (type) {
    CanonTextFieldType.Text -> KeyboardOptions(keyboardType = KeyboardType.Text)
    CanonTextFieldType.Search -> KeyboardOptions(keyboardType = KeyboardType.Text, imeAction = ImeAction.Search)
    CanonTextFieldType.Email -> KeyboardOptions(
        keyboardType = KeyboardType.Email, autoCorrectEnabled = false, capitalization = KeyboardCapitalization.None,
    )
    CanonTextFieldType.Password -> KeyboardOptions(keyboardType = KeyboardType.Password, autoCorrectEnabled = false)
    CanonTextFieldType.Url -> KeyboardOptions(
        keyboardType = KeyboardType.Uri, autoCorrectEnabled = false, capitalization = KeyboardCapitalization.None,
    )
    CanonTextFieldType.Tel -> KeyboardOptions(keyboardType = KeyboardType.Phone)
}

/** 호출자가 지정한 값을 두고, 지정하지 않은 값만 [type]으로 채운다. */
internal fun canonKeyboardOptions(type: CanonTextFieldType, caller: KeyboardOptions): KeyboardOptions =
    canonTypeKeyboardOptions(type).merge(caller)
