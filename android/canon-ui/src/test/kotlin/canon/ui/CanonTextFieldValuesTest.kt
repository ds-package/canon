package canon.ui

import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import canon.tokens.CanonControl
import canon.tokens.CanonSpacing
import canon.tokens.CanonTypography
import org.junit.Assert.assertEquals
import org.junit.Test

class CanonTextFieldValuesTest {
    @Test
    fun typeDecidesTheKeyboard() {
        val email = canonKeyboardOptions(CanonTextFieldType.Email, KeyboardOptions.Default)
        assertEquals(KeyboardType.Email, email.keyboardType)
        assertEquals(false, email.autoCorrectEnabled)
        assertEquals(KeyboardCapitalization.None, email.capitalization)
        assertEquals(ImeAction.Search, canonKeyboardOptions(CanonTextFieldType.Search, KeyboardOptions.Default).imeAction)
        assertEquals(KeyboardType.Password, canonKeyboardOptions(CanonTextFieldType.Password, KeyboardOptions.Default).keyboardType)
        assertEquals(KeyboardType.Uri, canonKeyboardOptions(CanonTextFieldType.Url, KeyboardOptions.Default).keyboardType)
        assertEquals(KeyboardType.Phone, canonKeyboardOptions(CanonTextFieldType.Tel, KeyboardOptions.Default).keyboardType)
        assertEquals(KeyboardType.Text, canonKeyboardOptions(CanonTextFieldType.Text, KeyboardOptions.Default).keyboardType)
    }

    @Test
    fun callerOptionsWinOverTheType() {
        val caller = KeyboardOptions(keyboardType = KeyboardType.Number, imeAction = ImeAction.Done, autoCorrectEnabled = true)
        val merged = canonKeyboardOptions(CanonTextFieldType.Email, caller)
        assertEquals(KeyboardType.Number, merged.keyboardType)
        assertEquals(ImeAction.Done, merged.imeAction)
        assertEquals(true, merged.autoCorrectEnabled)
        assertEquals(KeyboardCapitalization.None, merged.capitalization)
    }

    @Test
    fun metricsAndName() {
        assertEquals(CanonFieldMetrics(CanonControl.heightMd, CanonSpacing.spacing150, CanonTypography.label14), CanonFieldMetrics.of(CanonFieldSize.Md))
        assertEquals(CanonFieldMetrics(CanonControl.heightSm, CanonSpacing.spacing100, CanonTypography.label13), CanonFieldMetrics.of(CanonFieldSize.Sm))
        assertEquals(CanonFieldMetrics(CanonControl.heightLg, CanonSpacing.spacing200, CanonTypography.label16), CanonFieldMetrics.of(CanonFieldSize.Lg))
        assertEquals("Email, Required", canonFieldAccessibilityLabel("Email", required = true))
        assertEquals("Email", canonFieldAccessibilityLabel("Email", required = false))
    }
}
