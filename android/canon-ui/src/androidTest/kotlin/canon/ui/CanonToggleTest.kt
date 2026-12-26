package canon.ui

import androidx.compose.runtime.mutableStateOf
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.state.ToggleableState
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertHeightIsAtLeast
import androidx.compose.ui.test.captureToImage
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.click
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.unit.dp
import canon.tokens.CanonColors
import canon.tokens.CanonTheme
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import kotlin.math.abs

class CanonToggleTest {
    @get:Rule
    val rule = createComposeRule()

    private val tag = "toggle"

    private fun assertColor(expected: Color, actual: Color) {
        for ((a, e) in listOf(actual.red to expected.red, actual.green to expected.green, actual.blue to expected.blue)) {
            assertTrue("$actual != $expected", abs(a - e) < 0.02f)
        }
    }

    @Test
    fun palettesFollowTheReactStyles() {
        lateinit var c: CanonColors
        rule.setContent { CanonTheme(darkTheme = false) { c = CanonTheme.colors } }
        assertEquals(CanonCheckboxPalette(c.surfaceDefault, c.borderDefault, c.textInverse, c.textDefault), CanonCheckboxPalette.of(c, false, false, false, false))
        assertEquals(CanonCheckboxPalette(c.controlSelected, c.controlSelected, c.textInverse, c.textDefault), CanonCheckboxPalette.of(c, true, false, false, false))
        assertEquals(c.statusNegativeDefault, CanonCheckboxPalette.of(c, true, false, true, false).border)
        assertEquals(c.controlSelectedPressed, CanonCheckboxPalette.of(c, true, true, true, false).border)
        assertEquals(CanonCheckboxPalette(c.controlDisabled, c.borderDisabled, c.iconDisabled, c.textDisabled), CanonCheckboxPalette.of(c, true, false, true, true))
        assertEquals(CanonSwitchPalette(c.controlNeutral, c.surfaceDefault, c.textDefault), CanonSwitchPalette.of(c, false, false, false))
        assertEquals(CanonSwitchPalette(c.controlSelected, c.textInverse, c.textDefault), CanonSwitchPalette.of(c, true, false, false))
        assertEquals(c.controlSelectedPressed, CanonSwitchPalette.of(c, true, true, false).track)
        assertEquals(CanonSwitchPalette(c.controlDisabled, c.textInverse, c.textDisabled), CanonSwitchPalette.of(c, true, false, true))
    }

    @Test
    fun checkboxTogglesAndExposesItsSemantics() {
        val checked = mutableStateOf(false)
        rule.setContent {
            CanonTheme(darkTheme = false) {
                CanonCheckbox(
                    checked = checked.value, onCheckedChange = { checked.value = it }, label = "Accept the terms",
                    modifier = Modifier.testTag(tag), description = "Needed to continue", required = true,
                    validation = CanonValidation.Invalid("Accept to continue."),
                )
            }
        }
        rule.onNodeWithTag(tag)
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.Role, Role.Checkbox))
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.ToggleableState, ToggleableState.Off))
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.StateDescription, "unchecked, Required"))
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.Error, "Accept to continue."))
            .assert(SemanticsMatcher("label and description are merged") { node ->
                node.config.getOrElse(SemanticsProperties.Text) { emptyList() }.map { it.text } == listOf("Accept the terms", "Needed to continue")
            })
            .assertHeightIsAtLeast(48.dp)
            // 가운데는 description이므로 control 행을 누른다.
            .performTouchInput { click(androidx.compose.ui.geometry.Offset(10f, 24.dp.toPx())) }
        assertEquals(true, checked.value)
        rule.onNodeWithTag(tag).assert(SemanticsMatcher.expectValue(SemanticsProperties.ToggleableState, ToggleableState.On))
    }

    @Test
    fun descriptionTapDoesNotChangeTheState() {
        val checked = mutableStateOf(false)
        val on = mutableStateOf(false)
        rule.setContent {
            CanonTheme(darkTheme = false) {
                androidx.compose.foundation.layout.Column {
                    CanonCheckbox(
                        checked = checked.value, onCheckedChange = { checked.value = it }, label = "Accept the terms",
                        modifier = Modifier.testTag(tag), description = "Needed to continue",
                        validation = CanonValidation.Invalid("Accept to continue."),
                    )
                    CanonSwitch(
                        checked = on.value, onCheckedChange = { on.value = it }, label = "Notifications",
                        modifier = Modifier.testTag("switch"), description = "Get alerts.",
                    )
                }
            }
        }
        // 행(위 48dp) 아래의 description과 오류 문구를 누른다.
        rule.onNodeWithTag(tag).performTouchInput { click(androidx.compose.ui.geometry.Offset(centerX, height - 4f)) }
        rule.onNodeWithTag("switch").performTouchInput { click(androidx.compose.ui.geometry.Offset(centerX, height - 4f)) }
        rule.waitForIdle()
        assertEquals(false, checked.value)
        assertEquals(false, on.value)
        // control 행을 누르면 바뀐다.
        rule.onNodeWithTag(tag).performTouchInput { click(androidx.compose.ui.geometry.Offset(10f, 24.dp.toPx())) }
        rule.onNodeWithTag("switch").performTouchInput { click(androidx.compose.ui.geometry.Offset(10f, 24.dp.toPx())) }
        rule.waitForIdle()
        assertEquals(true, checked.value)
        assertEquals(true, on.value)
    }

    @Test
    fun indeterminateAndDisabledCheckbox() {
        val clicks = mutableStateOf(0)
        rule.setContent {
            CanonTheme(darkTheme = false) {
                CanonCheckbox(checked = false, onCheckedChange = { clicks.value += 1 }, label = "Select all", modifier = Modifier.testTag(tag),
                    enabled = false, indeterminate = true)
            }
        }
        rule.onNodeWithTag(tag)
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.ToggleableState, ToggleableState.Indeterminate))
            .assert(SemanticsMatcher.keyIsDefined(SemanticsProperties.Disabled))
            .performClick()
        assertEquals(0, clicks.value)
    }

    @Test
    fun checkboxRendersTheSelectedFill() {
        lateinit var c: CanonColors
        rule.setContent {
            CanonTheme(darkTheme = false) {
                c = CanonTheme.colors
                CanonCheckbox(checked = true, onCheckedChange = {}, label = "Accept", modifier = Modifier.testTag(tag))
            }
        }
        val bitmap = rule.onNodeWithTag(tag).captureToImage().asAndroidBitmap()
        val px = with(rule.density) { 1.5.dp.roundToPx() }
        val top = (bitmap.height - with(rule.density) { 20.dp.roundToPx() }) / 2
        assertColor(c.controlSelected, Color(bitmap.getPixel(px, top + with(rule.density) { 10.dp.roundToPx() })))
    }

    @Test
    fun switchTogglesWithTheSwitchRole() {
        val checked = mutableStateOf(false)
        lateinit var c: CanonColors
        rule.setContent {
            CanonTheme(darkTheme = false) {
                c = CanonTheme.colors
                // description이 없으면 switch 행이 48dp 터치 영역의 세로 가운데에 온다.
                CanonSwitch(checked = checked.value, onCheckedChange = { checked.value = it }, label = "Notifications",
                    modifier = Modifier.testTag(tag))
            }
        }
        val node = rule.onNodeWithTag(tag)
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.Role, Role.Switch))
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.ToggleableState, ToggleableState.Off))
            .assertHeightIsAtLeast(48.dp)
        val offBitmap = node.captureToImage().asAndroidBitmap()
        val mid = offBitmap.height / 2
        assertColor(c.controlNeutral, Color(offBitmap.getPixel(with(rule.density) { 30.dp.roundToPx() }, mid)))
        node.performClick()
        rule.waitForIdle()
        assertEquals(true, checked.value)
        val onBitmap = rule.onNodeWithTag(tag).captureToImage().asAndroidBitmap()
        assertColor(c.controlSelected, Color(onBitmap.getPixel(with(rule.density) { 6.dp.roundToPx() }, mid)))
        assertColor(c.textInverse, Color(onBitmap.getPixel(with(rule.density) { 26.dp.roundToPx() }, mid)))
    }
}
