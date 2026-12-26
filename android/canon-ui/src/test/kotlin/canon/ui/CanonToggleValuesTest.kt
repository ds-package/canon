package canon.ui

import androidx.compose.ui.graphics.vector.PathNode
import androidx.compose.ui.graphics.vector.addPathNodes
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class CanonToggleValuesTest {
    @Test
    fun requiredStateDescriptionAppendsTheFixedPhrase() {
        assertEquals("unchecked, Required", canonCheckboxStateDescription(checked = false, indeterminate = false))
        assertEquals("checked, Required", canonCheckboxStateDescription(checked = true, indeterminate = false))
        assertEquals("mixed, Required", canonCheckboxStateDescription(checked = true, indeterminate = true))
    }

    @Test
    fun problemsDescribeTheDebugChecks() {
        assertEquals(emptyList<String>(), canonToggleProblems("CanonCheckbox", "Terms", CanonValidation.Valid))
        assertEquals(2, canonToggleProblems("CanonCheckbox", " ", CanonValidation.Invalid("")).size)
    }

    @Test
    fun phosphorPathsParseWithoutChanges() {
        // 원본 문자열의 명령 순서가 그대로 path node가 된다.
        val minus = addPathNodes(CanonPhosphorIcons.MINUS_BOLD)
        assertEquals(PathNode.MoveTo(228f, 128f), minus.first())
        assertEquals(PathNode.Close, minus.last())
        assertEquals(2, minus.count { it is PathNode.HorizontalTo })
        val check = addPathNodes(CanonPhosphorIcons.CHECK_BOLD)
        assertEquals(PathNode.MoveTo(232.49f, 80.49f), check.first())
        assertTrue(check.any { it is PathNode.RelativeArcTo })
        assertTrue(check.contains(PathNode.LineTo(96f, 183f)))
    }
}
