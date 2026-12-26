package canon.ui

import canon.tokens.CanonControl
import canon.tokens.CanonIcon
import canon.tokens.CanonSpacing
import canon.tokens.CanonTypography
import org.junit.Assert.assertEquals
import org.junit.Assert.assertThrows
import org.junit.Assert.assertTrue
import org.junit.Test

/** 색 바인딩은 CanonTheme.colors가 필요해 androidTest의 CanonButtonTest가 검사한다. */
class CanonButtonValuesTest {
    @Test
    fun variantsFollowTheActionStyleDecision() {
        assertEquals(
            listOf("Primary", "Secondary", "Quiet", "Destructive"),
            CanonButtonVariant.entries.map { it.name },
        )
        // IconButton에는 destructive가 없고, 나머지는 같은 이름의 Button variant로 그린다.
        assertEquals(
            listOf(CanonButtonVariant.Primary, CanonButtonVariant.Secondary, CanonButtonVariant.Quiet),
            CanonIconButtonVariant.entries.map { it.buttonVariant },
        )
    }

    @Test
    fun metricsUseTheReactSizeTokens() {
        assertEquals(
            CanonButtonMetrics(CanonControl.heightLg, CanonSpacing.spacing200, CanonTypography.label16, CanonIcon.size20),
            CanonButtonMetrics.of(CanonButtonSize.Lg),
        )
        assertEquals(
            CanonButtonMetrics(CanonControl.heightMd, CanonSpacing.spacing150, CanonTypography.label14, CanonIcon.size18),
            CanonButtonMetrics.of(CanonButtonSize.Md),
        )
        assertEquals(
            CanonButtonMetrics(CanonControl.heightSm, CanonSpacing.spacing100, CanonTypography.label13, CanonIcon.size14),
            CanonButtonMetrics.of(CanonButtonSize.Sm),
        )
        assertTrue(CanonMinimumTouchTarget >= CanonControl.heightLg)
    }

    @Test
    fun debugCheckThrowsOnlyWhenDebuggable() {
        assertEquals(emptyList<String>(), canonButtonProblems("Save", null, pending = false, pendingLabel = ""))
        assertEquals(1, canonButtonProblems(" ", null, pending = false, pendingLabel = "Loading").size)
        assertEquals(1, canonButtonProblems(null, "", pending = false, pendingLabel = "Loading").size)
        assertEquals(1, canonButtonProblems("Save", null, pending = true, pendingLabel = " ").size)

        val warnings = mutableListOf<String>()
        val problems = canonButtonProblems(" ", null, pending = false, pendingLabel = "Loading")
        assertThrows(IllegalStateException::class.java) { canonDebugCheck(problems, debuggable = true) { warnings += it } }
        canonDebugCheck(problems, debuggable = false) { warnings += it }
        assertEquals(listOf("CanonButton requires a non-empty label"), warnings)
    }
}
