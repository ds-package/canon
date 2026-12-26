package canon.tokens

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontListFontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.font.ResourceFont
import androidx.compose.ui.unit.DpOffset
import androidx.compose.ui.unit.dp
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertSame
import org.junit.Assert.assertThrows
import org.junit.Assert.assertTrue
import org.junit.Test

class CanonThemeTest {
    @Test
    fun axisSelectionUsesTheModePalettes() {
        val cool = canonColors(darkTheme = false, CanonTint.Cool, CanonBrand.Default)
        val warm = canonColors(darkTheme = false, CanonTint.Warm, CanonBrand.Default)
        assertEquals(lightColors(TintPalette.of(CanonTint.Warm), BrandPalette.of(CanonBrand.Default)), warm)
        // tint 축이 바꾸는 표면색은 모드에 따라 달라지고, 축 밖의 프리미티브 참조는 그대로다.
        assertNotEquals(cool.surfaceDefault, warm.surfaceDefault)
        assertEquals(cool.statusInformativeDefault, warm.statusInformativeDefault)
    }

    @Test
    fun darkThemeSelectsTheDarkSet() {
        val light = canonColors(darkTheme = false, CanonTint.Cool, CanonBrand.Default)
        val dark = canonColors(darkTheme = true, CanonTint.Cool, CanonBrand.Default)
        assertEquals(darkColors(TintPalette.of(CanonTint.Cool), BrandPalette.of(CanonBrand.Default)), dark)
        assertNotEquals(light.backgroundDefault, dark.backgroundDefault)
    }

    @Test
    fun shapeSelectionUsesTheModeRadius() {
        assertEquals(CanonRadius.Sharp, CanonRadius.of(CanonShape.Sharp))
        assertNotEquals(CanonRadius.of(CanonShape.Default).radiusMd, CanonRadius.of(CanonShape.Sharp).radiusMd)
    }

    @Test
    fun nestedThemeCheckThrowsOnlyWhenDebuggable() {
        val warnings = mutableListOf<String>()
        assertThrows(IllegalStateException::class.java) {
            canonDebugCheck(condition = false, debuggable = true, message = { "nested" }, warn = { warnings += it })
        }
        assertTrue(warnings.isEmpty())

        canonDebugCheck(condition = false, debuggable = false, message = { "nested" }, warn = { warnings += it })
        assertEquals(listOf("nested"), warnings)

        canonDebugCheck(condition = true, debuggable = true, message = { error("평가하지 않는다") }, warn = { warnings += it })
        assertEquals(1, warnings.size)
    }

    @Test
    fun pretendardMapsFourStaticWeights() {
        val fonts = (Pretendard as FontListFontFamily).fonts.map { it as ResourceFont }
        assertEquals(
            listOf(
                R.font.pretendard_regular to FontWeight.W400,
                R.font.pretendard_medium to FontWeight.W500,
                R.font.pretendard_semibold to FontWeight.W600,
                R.font.pretendard_bold to FontWeight.W700,
            ),
            fonts.map { it.resId to it.weight },
        )
    }

    @Test
    fun everyTypographyStyleUsesPretendardWithABundledWeight() {
        val styles = CanonTypography::class.java.declaredMethods
            .filter { it.name.startsWith("get") && it.returnType == androidx.compose.ui.text.TextStyle::class.java }
            .map { it.name to it.invoke(CanonTypography) as androidx.compose.ui.text.TextStyle }
        // 개수는 토큰 JSON을 따라 바뀌므로 고정하지 않는다. 생성 파일과 JSON의 일치는 build-mobile.test.js가 검사한다.
        assertTrue(styles.isNotEmpty())
        val weights = setOf(FontWeight.W400, FontWeight.W500, FontWeight.W600, FontWeight.W700)
        for ((name, style) in styles) {
            assertSame(name, Pretendard, style.fontFamily)
            assertTrue(name, style.fontWeight in weights)
        }
    }

    @Test
    fun shadowLayersDrawBottomLayerFirst() {
        val shadows = canonShadowsInDrawOrder(CanonShadow.shadowMd)
        assertEquals(2, shadows.size)
        // CSS 첫 층(0 4px 6px -1px)이 가장 위이므로 마지막에 그린다.
        val top = shadows.last()
        assertEquals(6.dp, top.radius)
        assertEquals((-1).dp, top.spread)
        assertEquals(DpOffset(0.dp, 4.dp), top.offset)
        assertEquals(Color(red = 0f, green = 0f, blue = 0f, alpha = 0.1f), top.color)
        assertEquals(DpOffset(0.dp, 2.dp), shadows.first().offset)
        assertTrue(canonShadowsInDrawOrder(CanonShadow.shadowNone).isEmpty())
    }
}
