package canon.ui

import androidx.compose.foundation.layout.Box
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.graphics.painter.ColorPainter
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertHeightIsAtLeast
import androidx.compose.ui.test.assertHeightIsEqualTo
import androidx.compose.ui.test.assertWidthIsAtLeast
import androidx.compose.ui.test.captureToImage
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import canon.tokens.CanonColors
import canon.tokens.CanonTheme
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import kotlin.math.abs

class CanonButtonTest {
    @get:Rule
    val rule = createComposeRule()

    private val tag = "button"

    private fun colors(darkTheme: Boolean = false): CanonColors {
        lateinit var colors: CanonColors
        rule.setContent { CanonTheme(darkTheme = darkTheme) { colors = CanonTheme.colors } }
        return colors
    }

    private fun assertPixel(expected: Color, x: Int, y: Int) {
        val bitmap = rule.onNodeWithTag(tag).captureToImage().asAndroidBitmap()
        val actual = Color(bitmap.getPixel(x, y))
        for ((a, e) in listOf(actual.red to expected.red, actual.green to expected.green, actual.blue to expected.blue, actual.alpha to expected.alpha)) {
            assertTrue("$actual != $expected", abs(a - e) < 0.02f)
        }
    }

    @Test
    fun paletteFollowsTheReactVariants() {
        val light = colors()
        assertEquals(
            CanonButtonPalette(light.controlAccent, light.textOnStatus, Color.Transparent, light.overlayPressedInverse),
            CanonButtonPalette.of(CanonButtonVariant.Primary, light, disabled = false),
        )
        assertEquals(
            CanonButtonPalette(light.controlNeutral, light.textDefault, Color.Transparent, light.overlayPressed),
            CanonButtonPalette.of(CanonButtonVariant.Secondary, light, disabled = false),
        )
        assertEquals(
            CanonButtonPalette(Color.Transparent, light.textDefault, Color.Transparent, light.overlayPressed),
            CanonButtonPalette.of(CanonButtonVariant.Quiet, light, disabled = false),
        )
        assertEquals(
            CanonButtonPalette(light.statusNegativeDefault, light.textOnStatus, Color.Transparent, light.overlayPressedInverse),
            CanonButtonPalette.of(CanonButtonVariant.Destructive, light, disabled = false),
        )
        assertEquals(
            CanonButtonPalette(light.controlDisabled, light.textDisabled, light.borderDisabled, Color.Transparent),
            CanonButtonPalette.of(CanonButtonVariant.Destructive, light, disabled = true),
        )
    }

    @Test
    fun clickRunsOnlyWhenEnabledAndNotPending() {
        val clicks = mutableIntStateOf(0)
        val pending = mutableIntStateOf(0)
        val enabled = mutableIntStateOf(1)
        rule.setContent {
            CanonTheme(darkTheme = false) {
                CanonButton(
                    onClick = { clicks.intValue += 1 }, label = "Save", modifier = Modifier.testTag(tag),
                    enabled = enabled.intValue == 1, pending = pending.intValue == 1,
                )
            }
        }
        rule.onNodeWithTag(tag).performClick()
        assertEquals(1, clicks.intValue)
        pending.intValue = 1
        rule.waitForIdle()
        rule.onNodeWithTag(tag).performClick()
        assertEquals(1, clicks.intValue)
        pending.intValue = 0
        enabled.intValue = 0
        rule.waitForIdle()
        rule.onNodeWithTag(tag).performClick()
        assertEquals(1, clicks.intValue)
    }

    @Test
    fun pendingKeepsTheNameAndExposesTheStateDescription() {
        rule.setContent {
            CanonTheme(darkTheme = false) {
                CanonButton(onClick = {}, label = "Save", modifier = Modifier.testTag(tag), pending = true, pendingLabel = "Saving")
            }
        }
        rule.onNodeWithTag(tag, useUnmergedTree = false)
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.Role, Role.Button))
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.StateDescription, "Saving"))
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.Text, listOf(androidx.compose.ui.text.AnnotatedString("Save"))))
    }

    @Test
    fun iconButtonUsesTheContentDescriptionAsItsOnlyName() {
        rule.setContent {
            CanonTheme(darkTheme = false) {
                CanonIconButton(onClick = {}, icon = ColorPainter(Color.Black), contentDescription = "Close")
            }
        }
        rule.onNodeWithContentDescription("Close")
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.Role, Role.Button))
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.ContentDescription, listOf("Close")))
            .assertWidthIsAtLeast(48.dp)
            .assertHeightIsEqualTo(48.dp)
    }

    @Test
    fun everySizeKeepsTheTouchTarget() {
        rule.setContent {
            CanonTheme(darkTheme = false) {
                Box { CanonButton(onClick = {}, label = "Save", modifier = Modifier.testTag(tag), size = CanonButtonSize.Sm) }
            }
        }
        rule.onNodeWithTag(tag).assertHeightIsEqualTo(48.dp).assertWidthIsAtLeast(48.dp)
    }

    @Test
    fun heightGrowsWithTheFontScale() {
        var scaled = 0f
        rule.setContent {
            val density = LocalDensity.current
            CompositionLocalProvider(LocalDensity provides Density(density.density, fontScale = 2f)) {
                scaled = with(LocalDensity.current) { 48.sp.toDp().value }
                CanonTheme(darkTheme = false) {
                    CanonButton(onClick = {}, label = "Save", modifier = Modifier.testTag(tag), size = CanonButtonSize.Lg)
                }
            }
        }
        // 글꼴 배율은 비선형이라 큰 값일수록 덜 커진다. lg 최소 높이 48은 배율 2에서 48dp보다 커진다.
        assertTrue("48sp at fontScale 2 is $scaled dp", scaled > 48f)
        rule.onNodeWithTag(tag).assertHeightIsAtLeast(scaled.dp)
    }

    @Test
    fun primaryRendersTheAccentFillAndTheVisibleHeight() {
        lateinit var colors: CanonColors
        rule.setContent {
            CanonTheme(darkTheme = false) {
                colors = CanonTheme.colors
                CanonButton(onClick = {}, label = "Save", modifier = Modifier.testTag(tag), variant = CanonButtonVariant.Primary, size = CanonButtonSize.Md)
            }
        }
        val density = rule.density
        val bitmap = rule.onNodeWithTag(tag).captureToImage().asAndroidBitmap()
        // md는 보이는 높이 40dp가 터치 영역 48dp의 가운데에 있다.
        val top = with(density) { 4.dp.roundToPx() }
        assertPixel(colors.controlAccent, with(density) { 3.dp.roundToPx() }, bitmap.height / 2)
        // 보이는 영역 위(터치 영역)는 채움 색이 아니고, 보이는 영역 안은 채움 색이다.
        assertTrue(Color(bitmap.getPixel(bitmap.width / 2, top - 2)) != colors.controlAccent)
        assertPixel(colors.controlAccent, bitmap.width / 2, top + 1)
    }

    @Test
    fun disabledRendersTheDisabledFillInDark() {
        lateinit var colors: CanonColors
        rule.setContent {
            CanonTheme(darkTheme = true) {
                colors = CanonTheme.colors
                CanonButton(onClick = {}, label = "Save", modifier = Modifier.testTag(tag), enabled = false)
            }
        }
        val heightPx = rule.onNodeWithTag(tag).captureToImage().height
        assertPixel(colors.controlDisabled, with(rule.density) { 3.dp.roundToPx() }, heightPx / 2)
    }
}
