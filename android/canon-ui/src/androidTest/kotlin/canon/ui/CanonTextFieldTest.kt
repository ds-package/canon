package canon.ui

import androidx.compose.foundation.layout.Column
import androidx.compose.runtime.mutableStateOf
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertIsFocused
import androidx.compose.ui.test.assertIsNotFocused
import androidx.compose.ui.test.captureToImage
import androidx.compose.ui.test.click
import androidx.compose.ui.test.hasAnyAncestor
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performTextInput
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.unit.dp
import canon.tokens.CanonColors
import canon.tokens.CanonTheme
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import kotlin.math.abs

class CanonTextFieldTest {
    @get:Rule
    val rule = createComposeRule()

    private val tag = "field"

    /** 컴포넌트 안의 입력 node다. */
    private fun input(tag: String) = rule.onNode(hasSetTextAction() and hasAnyAncestor(hasTestTag(tag)))

    private fun assertColor(expected: Color, actual: Color) {
        for ((a, e) in listOf(actual.red to expected.red, actual.green to expected.green, actual.blue to expected.blue)) {
            assertTrue("$actual != $expected", abs(a - e) < 0.02f)
        }
    }

    @Test
    fun paletteFollowsTheReactStyles() {
        lateinit var c: CanonColors
        rule.setContent { CanonTheme(darkTheme = false) { c = CanonTheme.colors } }
        assertEquals(CanonFieldPalette(c.surfaceDefault, c.borderDefault, c.textDefault, c.textPlaceholder, false), CanonFieldPalette.of(c, false, false, false, false))
        assertEquals(CanonFieldPalette(c.surfaceDefault, c.borderFocus, c.textDefault, c.textPlaceholder, true), CanonFieldPalette.of(c, true, false, false, false))
        assertEquals(c.statusNegativeDefault, CanonFieldPalette.of(c, true, true, false, false).border)
        assertEquals(c.surfaceTinted, CanonFieldPalette.of(c, false, false, false, true).background)
        assertEquals(CanonFieldPalette(c.controlDisabled, c.borderDisabled, c.textDisabled, c.textDisabled, false), CanonFieldPalette.of(c, true, true, true, false))
    }

    @Test
    fun editsAndExposesItsSemantics() {
        val text = mutableStateOf("")
        rule.setContent {
            CanonTheme(darkTheme = false) {
                CanonTextField(
                    value = text.value, onValueChange = { text.value = it }, label = "Email", modifier = Modifier.testTag(tag),
                    type = CanonTextFieldType.Search, description = "Work email", required = true,
                    validation = CanonValidation.Invalid("Enter your email."),
                )
            }
        }
        input(tag)
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.Error, "Enter your email."))
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.ImeAction, ImeAction.Search))
            .assert(SemanticsMatcher("name and description are merged") { node ->
                val description = node.config.getOrElse(SemanticsProperties.ContentDescription) { emptyList() }
                description == listOf("Email, Required", "Work email")
            })
            .performTextInput("a@b.c")
        assertEquals("a@b.c", text.value)
    }

    @Test
    fun focusRequesterLabelAndDescriptionTaps() {
        val requester = FocusRequester()
        rule.setContent {
            CanonTheme(darkTheme = false) {
                Column {
                    CanonTextField(value = "", onValueChange = {}, label = "Email", modifier = Modifier.testTag(tag).focusRequester(requester),
                        description = "Work email")
                    CanonTextField(value = "", onValueChange = {}, label = "Name", modifier = Modifier.testTag("other"))
                }
            }
        }
        // 호출자의 focusRequester가 내부 입력에 닿는다(결정 14, 재검토 조건 3).
        rule.runOnIdle { requester.requestFocus() }
        input(tag).assertIsFocused()
        // label을 탭하면 focus가 간다.
        rule.onNodeWithTag("other").performTouchInput { click(Offset(10f, 8.dp.toPx())) }
        input("other").assertIsFocused()
        // description을 탭해도 focus가 가지 않는다.
        rule.onNodeWithTag(tag).performTouchInput { click(Offset(centerX, height - 6.dp.toPx())) }
        input(tag).assertIsNotFocused()
        input("other").assertIsFocused()
    }

    @Test
    fun readOnlyAndPasswordAndTouchTarget() {
        val text = mutableStateOf("fixed")
        lateinit var c: CanonColors
        rule.setContent {
            CanonTheme(darkTheme = false) {
                c = CanonTheme.colors
                Column {
                    CanonTextField(value = text.value, onValueChange = { text.value = it }, label = "Code", modifier = Modifier.testTag(tag), readOnly = true)
                    CanonTextField(value = "secret", onValueChange = {}, label = "Password", modifier = Modifier.testTag("password"), type = CanonTextFieldType.Password)
                }
            }
        }
        input("password").assert(SemanticsMatcher.keyIsDefined(SemanticsProperties.Password))
        val bitmap = rule.onNodeWithTag(tag).captureToImage().asAndroidBitmap()
        // label(20dp)과 간격(4dp) 아래 48dp 터치 영역이 있고, 그 가운데 40dp 상자가 있다.
        val px = { dp: Int -> with(rule.density) { dp.dp.roundToPx() } }
        assertEquals(px(20 + 4 + 48).toFloat(), bitmap.height.toFloat(), px(1).toFloat())
        assertColor(c.surfaceTinted, Color(bitmap.getPixel(px(6), bitmap.height - px(24))))
        assertEquals("fixed", text.value)
    }
}
