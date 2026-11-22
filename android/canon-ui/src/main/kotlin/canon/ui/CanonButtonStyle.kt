package canon.ui

import android.content.pm.ApplicationInfo
import android.provider.Settings
import android.util.Log
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.sizeIn
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import canon.tokens.CanonBorder
import canon.tokens.CanonColors
import canon.tokens.CanonControl
import canon.tokens.CanonIcon
import canon.tokens.CanonRadius
import canon.tokens.CanonSpacing
import canon.tokens.CanonTheme
import canon.tokens.CanonTypography

/** 한 상태의 Button 색이다. 고르는 규칙은 React `styles.css`의 Button variant와 같다. */
@Immutable
internal data class CanonButtonPalette(
    val background: Color,
    val foreground: Color,
    val border: Color,
    /** 눌린 동안 배경 위에 얹는 색이다. */
    val pressedOverlay: Color,
) {
    companion object {
        /** [disabled]는 사용할 수 없고 pending이 아닐 때 `true`다. pending은 원래 색을 유지한다. */
        fun of(variant: CanonButtonVariant, colors: CanonColors, disabled: Boolean): CanonButtonPalette {
            if (disabled) {
                return CanonButtonPalette(colors.controlDisabled, colors.textDisabled, colors.borderDisabled, Color.Transparent)
            }
            return when (variant) {
                CanonButtonVariant.Primary ->
                    CanonButtonPalette(colors.controlAccent, colors.textOnStatus, Color.Transparent, colors.overlayPressedInverse)
                CanonButtonVariant.Secondary ->
                    CanonButtonPalette(colors.controlNeutral, colors.textDefault, Color.Transparent, colors.overlayPressed)
                CanonButtonVariant.Quiet ->
                    CanonButtonPalette(Color.Transparent, colors.textDefault, Color.Transparent, colors.overlayPressed)
                CanonButtonVariant.Destructive ->
                    CanonButtonPalette(colors.statusNegativeDefault, colors.textOnStatus, Color.Transparent, colors.overlayPressedInverse)
            }
        }
    }
}

/** size별 치수다. 값은 React `styles.css`의 Button size와 같은 토큰이다. */
@Immutable
internal data class CanonButtonMetrics(
    /** 기본 글꼴 크기의 보이는 최소 높이다. */
    val height: Dp,
    val horizontalPadding: Dp,
    val textStyle: TextStyle,
    val iconSize: Dp,
) {
    fun cornerRadius(size: CanonButtonSize, radius: CanonRadius): Dp = when (size) {
        CanonButtonSize.Lg -> radius.radius2xl
        CanonButtonSize.Md -> radius.radiusLg
        CanonButtonSize.Sm -> radius.radiusMd
    }

    companion object {
        fun of(size: CanonButtonSize): CanonButtonMetrics = when (size) {
            CanonButtonSize.Lg -> CanonButtonMetrics(CanonControl.heightLg, CanonSpacing.spacing200, CanonTypography.label16, CanonIcon.size20)
            CanonButtonSize.Md -> CanonButtonMetrics(CanonControl.heightMd, CanonSpacing.spacing150, CanonTypography.label14, CanonIcon.size18)
            CanonButtonSize.Sm -> CanonButtonMetrics(CanonControl.heightSm, CanonSpacing.spacing100, CanonTypography.label13, CanonIcon.size14)
        }
    }
}

/** Android 터치 영역 하한이다(docs/decisions/mobile-foundation.md, Compose accessibility 기본값). */
internal val CanonMinimumTouchTarget: Dp = 48.dp

/** debug check로 검사하는 조건이다. 실패한 조건의 설명을 돌려준다. */
internal fun canonButtonProblems(label: String?, contentDescription: String?, pending: Boolean, pendingLabel: String): List<String> =
    buildList {
        if (label != null && label.isBlank()) add("CanonButton requires a non-empty label")
        if (contentDescription != null && contentDescription.isBlank()) add("CanonIconButton requires a non-empty contentDescription")
        if (pending && pendingLabel.isBlank()) add("pendingLabel must be non-empty while pending")
    }

/**
 * 타입으로 막지 못한 오용을 알린다. 소비 앱이 debuggable이면 예외를 던지고, 그 밖에는 경고 log만 남긴다
 * (docs/decisions/mobile-components.md 결정 13).
 */
internal fun canonDebugCheck(problems: List<String>, debuggable: Boolean, warn: (String) -> Unit) {
    if (problems.isEmpty()) return
    val message = problems.joinToString("; ")
    if (debuggable) throw IllegalStateException(message)
    warn(message)
}

@Composable
internal fun rememberCanonDebuggable(): Boolean {
    val context = LocalContext.current
    return remember(context) { (context.applicationInfo.flags and ApplicationInfo.FLAG_DEBUGGABLE) != 0 }
}

internal fun canonWarn(message: String) {
    Log.w("Canon", message)
}

/**
 * Button 한 개의 배경, 테두리, 눌림, focus, pending 표시와 터치 영역을 그린다.
 *
 * @param iconShape IconButton이면 외곽선이고, 텍스트 Button이면 `null`이다.
 * @param contentDescription IconButton의 이름이다. 텍스트 Button은 label이 이름이므로 `null`이다.
 */
@Composable
internal fun CanonButtonChrome(
    onClick: () -> Unit,
    modifier: Modifier,
    enabled: Boolean,
    variant: CanonButtonVariant,
    size: CanonButtonSize,
    iconShape: CanonIconButtonShape?,
    pending: Boolean,
    pendingLabel: String,
    contentDescription: String?,
    content: @Composable (iconSize: Dp, color: Color, textStyle: TextStyle) -> Unit,
) {
    val interactionSource = remember { MutableInteractionSource() }
    val pressed by interactionSource.collectIsPressedAsState()
    val focused by interactionSource.collectIsFocusedAsState()
    val colors = CanonTheme.colors
    val palette = CanonButtonPalette.of(variant, colors, disabled = !enabled && !pending)
    val metrics = CanonButtonMetrics.of(size)
    val density = LocalDensity.current
    // 높이와 아이콘은 글자처럼 글꼴 배율을 따라 커진다. sp를 거치면 Android 14의 비선형 배율도 같이 따른다.
    val height = with(density) { metrics.height.value.sp.toDp() }
    val iconSize = with(density) { metrics.iconSize.value.sp.toDp() }
    val radius = if (iconShape == CanonIconButtonShape.Round) CanonTheme.radius.radiusFull else metrics.cornerRadius(size, CanonTheme.radius)
    val shape = RoundedCornerShape(radius)

    Box(
        modifier = modifier
            .sizeIn(minWidth = CanonMinimumTouchTarget, minHeight = CanonMinimumTouchTarget)
            .clickable(
                interactionSource = interactionSource,
                indication = null,
                enabled = enabled,
                role = Role.Button,
                onClick = { if (!pending) onClick() },
            )
            .semantics {
                if (contentDescription != null) this.contentDescription = contentDescription
                if (pending) stateDescription = pendingLabel
            },
        contentAlignment = Alignment.Center,
    ) {
        Box(
            modifier = Modifier
                .then(if (focused) Modifier.canonFocusRing(colors.borderFocus, radius) else Modifier)
                .heightIn(min = height)
                .then(if (iconShape != null) Modifier.widthIn(min = height) else Modifier)
                .background(palette.background, shape)
                .then(if (pressed && !pending) Modifier.background(palette.pressedOverlay, shape) else Modifier)
                .border(CanonBorder.widthDefault, palette.border, shape)
                .padding(horizontal = if (iconShape == null) metrics.horizontalPadding else 0.dp),
            contentAlignment = Alignment.Center,
        ) {
            Row(
                modifier = Modifier.alpha(if (pending) 0f else 1f),
                horizontalArrangement = Arrangement.spacedBy(CanonSpacing.spacing100, Alignment.CenterHorizontally),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                content(iconSize, palette.foreground, metrics.textStyle)
            }
            if (pending) CanonSpinner(iconSize, palette.foreground)
        }
    }
}

/** keyboard focus 표시다. React focus-visible과 같이 border/focus 색, focus 두께, 2dp 바깥 간격이다. */
internal fun Modifier.canonFocusRing(color: Color, radius: Dp): Modifier = drawWithContent {
    drawContent()
    val width = CanonBorder.widthFocus.toPx()
    val inset = 2.dp.toPx() + width / 2
    drawRoundRect(
        color = color,
        topLeft = Offset(-inset, -inset),
        size = Size(size.width + inset * 2, size.height + inset * 2),
        cornerRadius = CornerRadius(radius.toPx() + inset),
        style = Stroke(width),
    )
}

/**
 * pending 동안 label 자리에 그리는 원호다. React spinner와 같이 2dp 선, 3/4 원, 640ms 회전이고,
 * 시스템 애니메이션 제거 설정에서는 회전하지 않는다. 보조 기술에는 드러내지 않는다.
 */
@Composable
private fun CanonSpinner(size: Dp, color: Color) {
    val context = LocalContext.current
    val reduceMotion = remember(context) {
        Settings.Global.getFloat(context.contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f) == 0f
    }
    val angle = if (reduceMotion) {
        0f
    } else {
        val transition = rememberInfiniteTransition(label = "CanonSpinner")
        transition.animateFloat(
            initialValue = 0f,
            targetValue = 360f,
            animationSpec = infiniteRepeatable(tween(durationMillis = 640, easing = LinearEasing), RepeatMode.Restart),
            label = "CanonSpinnerAngle",
        ).value
    }
    Canvas(Modifier.size(size)) {
        val stroke = 2.dp.toPx()
        rotate(angle) {
            drawArc(
                color = color,
                startAngle = 0f,
                sweepAngle = 270f,
                useCenter = false,
                topLeft = Offset(stroke / 2, stroke / 2),
                size = Size(this.size.width - stroke, this.size.height - stroke),
                style = Stroke(stroke),
            )
        }
    }
}
