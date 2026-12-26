package canon.tokens

import android.content.pm.ApplicationInfo
import android.util.Log
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.ReadOnlyComposable
import androidx.compose.runtime.remember
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.platform.LocalContext

private val LocalCanonColors = staticCompositionLocalOf { canonColors(darkTheme = false, CanonTint.Cool, CanonBrand.Default) }
private val LocalCanonRadius = staticCompositionLocalOf { CanonRadius.of(CanonShape.Default) }
private val LocalCanonThemeApplied = staticCompositionLocalOf { false }

/**
 * 앱 루트에서 Canon 테마의 appearance와 축 모드를 한 번 정한다.
 *
 * 하위 composable은 [CanonTheme.colors], [CanonTheme.radius]로 값을 읽는다. 이 함수를 부르지 않으면
 * light 색 세트와 기본 축 모드(tint `Cool`, brand `Default`, shape `Default`)를 쓴다. web `:root`와 같은 값이다.
 *
 * ### 제약
 * - 하위 영역의 축 재정의는 지원하지 않는다. 이미 [CanonTheme] 안에서 다시 부르면 debug check가 실패한다(debug check).
 *   소비 앱이 debuggable이면 예외를 던지고, 그 밖에는 경고 log만 남긴다.
 * - Canon은 `MaterialTheme`을 감싸거나 Material `ColorScheme`에 매핑하지 않는다.
 *
 * @param darkTheme dark 색 세트를 쓸지 여부다. 기본값은 시스템 설정(`isSystemInDarkTheme()`)이다.
 * @param tint 배경·표면·테두리·컨트롤 중립색의 색조 축 모드다. 기본값은 [CanonTint.Cool]이다.
 * @param brand 브랜드 색 축 모드다. 기본값은 [CanonBrand.Default]다.
 * @param shape 모서리 반경 축 모드다. 기본값은 [CanonShape.Default]다.
 * @param content 테마 값을 읽을 앱 content다.
 */
@Composable
fun CanonTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    tint: CanonTint = CanonTint.Cool,
    brand: CanonBrand = CanonBrand.Default,
    shape: CanonShape = CanonShape.Default,
    content: @Composable () -> Unit,
) {
    val context = LocalContext.current
    canonDebugCheck(
        condition = !LocalCanonThemeApplied.current,
        debuggable = (context.applicationInfo.flags and ApplicationInfo.FLAG_DEBUGGABLE) != 0,
        message = { "CanonTheme은 앱 루트에서 한 번만 호출한다. 하위 영역의 축 재정의는 지원하지 않는다." },
        warn = { Log.w("Canon", it) },
    )
    val colors = remember(darkTheme, tint, brand) { canonColors(darkTheme, tint, brand) }
    CompositionLocalProvider(
        LocalCanonColors provides colors,
        LocalCanonRadius provides CanonRadius.of(shape),
        LocalCanonThemeApplied provides true,
        content = content,
    )
}

/** 현재 composition의 Canon 테마 값이다. */
object CanonTheme {
    /** 가장 가까운 [CanonTheme] 호출이 고른 appearance와 tint·brand의 semantic 색이다. */
    val colors: CanonColors
        @Composable @ReadOnlyComposable get() = LocalCanonColors.current

    /** 가장 가까운 [CanonTheme] 호출이 고른 shape 모드의 모서리 반경이다. */
    val radius: CanonRadius
        @Composable @ReadOnlyComposable get() = LocalCanonRadius.current
}

/** appearance와 축 모드로 semantic 색 세트를 고른다. */
internal fun canonColors(darkTheme: Boolean, tint: CanonTint, brand: CanonBrand): CanonColors {
    val tintPalette = TintPalette.of(tint)
    val brandPalette = BrandPalette.of(brand)
    return if (darkTheme) darkColors(tintPalette, brandPalette) else lightColors(tintPalette, brandPalette)
}

/**
 * 타입으로 막지 못한 오용을 알리는 내부 검사다.
 *
 * 소비 앱이 debuggable이면 예외를 던지고, 그 밖에는 [warn]으로 경고만 남겨 production crash를 만들지 않는다.
 */
internal inline fun canonDebugCheck(
    condition: Boolean,
    debuggable: Boolean,
    message: () -> String,
    warn: (String) -> Unit,
) {
    if (condition) return
    if (debuggable) throw IllegalStateException(message())
    warn(message())
}
