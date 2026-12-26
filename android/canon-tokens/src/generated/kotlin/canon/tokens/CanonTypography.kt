// 생성된 파일이다. 직접 고치지 않는다. 원본은 @canon/tokens 2.0.0이고 packages/tokens/scripts/build-mobile.js가 만든다.
package canon.tokens

import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.LineHeightStyle
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp

private val CanonLineHeightStyle = LineHeightStyle(
    alignment = LineHeightStyle.Alignment.Center,
    trim = LineHeightStyle.Trim.None,
)

/** 합성 글자 스타일이다. 글꼴은 번들한 Pretendard, 글자 크기는 sp, 행간은 글자 크기에 대한 비율(em), 자간은 em이다. */
object CanonTypography {
    val display48: TextStyle = TextStyle(
        fontFamily = Pretendard,
        fontWeight = FontWeight.W700,
        fontSize = 48.sp,
        lineHeight = (60f / 48f).em,
        letterSpacing = (-0.02).em,
        lineHeightStyle = CanonLineHeightStyle,
    )
    val display60: TextStyle = TextStyle(
        fontFamily = Pretendard,
        fontWeight = FontWeight.W700,
        fontSize = 60.sp,
        lineHeight = (72f / 60f).em,
        letterSpacing = (-0.02).em,
        lineHeightStyle = CanonLineHeightStyle,
    )
    val heading20: TextStyle = TextStyle(
        fontFamily = Pretendard,
        fontWeight = FontWeight.W600,
        fontSize = 20.sp,
        lineHeight = (28f / 20f).em,
        letterSpacing = (0).em,
        lineHeightStyle = CanonLineHeightStyle,
    )
    val heading24: TextStyle = TextStyle(
        fontFamily = Pretendard,
        fontWeight = FontWeight.W600,
        fontSize = 24.sp,
        lineHeight = (32f / 24f).em,
        letterSpacing = (0).em,
        lineHeightStyle = CanonLineHeightStyle,
    )
    val heading30: TextStyle = TextStyle(
        fontFamily = Pretendard,
        fontWeight = FontWeight.W600,
        fontSize = 30.sp,
        lineHeight = (40f / 30f).em,
        letterSpacing = (-0.01).em,
        lineHeightStyle = CanonLineHeightStyle,
    )
    val heading36: TextStyle = TextStyle(
        fontFamily = Pretendard,
        fontWeight = FontWeight.W600,
        fontSize = 36.sp,
        lineHeight = (48f / 36f).em,
        letterSpacing = (-0.01).em,
        lineHeightStyle = CanonLineHeightStyle,
    )
    val body13: TextStyle = TextStyle(
        fontFamily = Pretendard,
        fontWeight = FontWeight.W400,
        fontSize = 13.sp,
        lineHeight = (20f / 13f).em,
        letterSpacing = (0).em,
        lineHeightStyle = CanonLineHeightStyle,
    )
    val body13Semibold: TextStyle = TextStyle(
        fontFamily = Pretendard,
        fontWeight = FontWeight.W600,
        fontSize = 13.sp,
        lineHeight = (20f / 13f).em,
        letterSpacing = (0).em,
        lineHeightStyle = CanonLineHeightStyle,
    )
    val body13Strong: TextStyle = TextStyle(
        fontFamily = Pretendard,
        fontWeight = FontWeight.W600,
        fontSize = 13.sp,
        lineHeight = (20f / 13f).em,
        letterSpacing = (0).em,
        lineHeightStyle = CanonLineHeightStyle,
    )
    val body14: TextStyle = TextStyle(
        fontFamily = Pretendard,
        fontWeight = FontWeight.W400,
        fontSize = 14.sp,
        lineHeight = (22f / 14f).em,
        letterSpacing = (0).em,
        lineHeightStyle = CanonLineHeightStyle,
    )
    val body14Semibold: TextStyle = TextStyle(
        fontFamily = Pretendard,
        fontWeight = FontWeight.W600,
        fontSize = 14.sp,
        lineHeight = (22f / 14f).em,
        letterSpacing = (0).em,
        lineHeightStyle = CanonLineHeightStyle,
    )
    val body14Strong: TextStyle = TextStyle(
        fontFamily = Pretendard,
        fontWeight = FontWeight.W600,
        fontSize = 14.sp,
        lineHeight = (22f / 14f).em,
        letterSpacing = (0).em,
        lineHeightStyle = CanonLineHeightStyle,
    )
    val body16: TextStyle = TextStyle(
        fontFamily = Pretendard,
        fontWeight = FontWeight.W400,
        fontSize = 16.sp,
        lineHeight = (26f / 16f).em,
        letterSpacing = (0).em,
        lineHeightStyle = CanonLineHeightStyle,
    )
    val body16Semibold: TextStyle = TextStyle(
        fontFamily = Pretendard,
        fontWeight = FontWeight.W600,
        fontSize = 16.sp,
        lineHeight = (26f / 16f).em,
        letterSpacing = (0).em,
        lineHeightStyle = CanonLineHeightStyle,
    )
    val body16Strong: TextStyle = TextStyle(
        fontFamily = Pretendard,
        fontWeight = FontWeight.W600,
        fontSize = 16.sp,
        lineHeight = (26f / 16f).em,
        letterSpacing = (0).em,
        lineHeightStyle = CanonLineHeightStyle,
    )
    val body18: TextStyle = TextStyle(
        fontFamily = Pretendard,
        fontWeight = FontWeight.W400,
        fontSize = 18.sp,
        lineHeight = (28f / 18f).em,
        letterSpacing = (0).em,
        lineHeightStyle = CanonLineHeightStyle,
    )
    val body18Semibold: TextStyle = TextStyle(
        fontFamily = Pretendard,
        fontWeight = FontWeight.W600,
        fontSize = 18.sp,
        lineHeight = (28f / 18f).em,
        letterSpacing = (0).em,
        lineHeightStyle = CanonLineHeightStyle,
    )
    val body18Strong: TextStyle = TextStyle(
        fontFamily = Pretendard,
        fontWeight = FontWeight.W600,
        fontSize = 18.sp,
        lineHeight = (28f / 18f).em,
        letterSpacing = (0).em,
        lineHeightStyle = CanonLineHeightStyle,
    )
    val label10: TextStyle = TextStyle(
        fontFamily = Pretendard,
        fontWeight = FontWeight.W500,
        fontSize = 10.sp,
        lineHeight = (16f / 10f).em,
        letterSpacing = (0).em,
        lineHeightStyle = CanonLineHeightStyle,
    )
    val label11: TextStyle = TextStyle(
        fontFamily = Pretendard,
        fontWeight = FontWeight.W500,
        fontSize = 11.sp,
        lineHeight = (16f / 11f).em,
        letterSpacing = (0).em,
        lineHeightStyle = CanonLineHeightStyle,
    )
    val label12: TextStyle = TextStyle(
        fontFamily = Pretendard,
        fontWeight = FontWeight.W500,
        fontSize = 12.sp,
        lineHeight = (16f / 12f).em,
        letterSpacing = (0).em,
        lineHeightStyle = CanonLineHeightStyle,
    )
    val label12Semibold: TextStyle = TextStyle(
        fontFamily = Pretendard,
        fontWeight = FontWeight.W600,
        fontSize = 12.sp,
        lineHeight = (16f / 12f).em,
        letterSpacing = (0).em,
        lineHeightStyle = CanonLineHeightStyle,
    )
    val label12Strong: TextStyle = TextStyle(
        fontFamily = Pretendard,
        fontWeight = FontWeight.W600,
        fontSize = 12.sp,
        lineHeight = (16f / 12f).em,
        letterSpacing = (0).em,
        lineHeightStyle = CanonLineHeightStyle,
    )
    val label13: TextStyle = TextStyle(
        fontFamily = Pretendard,
        fontWeight = FontWeight.W500,
        fontSize = 13.sp,
        lineHeight = (18f / 13f).em,
        letterSpacing = (0).em,
        lineHeightStyle = CanonLineHeightStyle,
    )
    val label13Semibold: TextStyle = TextStyle(
        fontFamily = Pretendard,
        fontWeight = FontWeight.W600,
        fontSize = 13.sp,
        lineHeight = (18f / 13f).em,
        letterSpacing = (0).em,
        lineHeightStyle = CanonLineHeightStyle,
    )
    val label13Strong: TextStyle = TextStyle(
        fontFamily = Pretendard,
        fontWeight = FontWeight.W600,
        fontSize = 13.sp,
        lineHeight = (18f / 13f).em,
        letterSpacing = (0).em,
        lineHeightStyle = CanonLineHeightStyle,
    )
    val label14: TextStyle = TextStyle(
        fontFamily = Pretendard,
        fontWeight = FontWeight.W500,
        fontSize = 14.sp,
        lineHeight = (20f / 14f).em,
        letterSpacing = (0).em,
        lineHeightStyle = CanonLineHeightStyle,
    )
    val label14Semibold: TextStyle = TextStyle(
        fontFamily = Pretendard,
        fontWeight = FontWeight.W600,
        fontSize = 14.sp,
        lineHeight = (20f / 14f).em,
        letterSpacing = (0).em,
        lineHeightStyle = CanonLineHeightStyle,
    )
    val label14Strong: TextStyle = TextStyle(
        fontFamily = Pretendard,
        fontWeight = FontWeight.W600,
        fontSize = 14.sp,
        lineHeight = (20f / 14f).em,
        letterSpacing = (0).em,
        lineHeightStyle = CanonLineHeightStyle,
    )
    val label16: TextStyle = TextStyle(
        fontFamily = Pretendard,
        fontWeight = FontWeight.W500,
        fontSize = 16.sp,
        lineHeight = (24f / 16f).em,
        letterSpacing = (0).em,
        lineHeightStyle = CanonLineHeightStyle,
    )
    val label16Semibold: TextStyle = TextStyle(
        fontFamily = Pretendard,
        fontWeight = FontWeight.W600,
        fontSize = 16.sp,
        lineHeight = (24f / 16f).em,
        letterSpacing = (0).em,
        lineHeightStyle = CanonLineHeightStyle,
    )
    val label16Strong: TextStyle = TextStyle(
        fontFamily = Pretendard,
        fontWeight = FontWeight.W600,
        fontSize = 16.sp,
        lineHeight = (24f / 16f).em,
        letterSpacing = (0).em,
        lineHeightStyle = CanonLineHeightStyle,
    )
    val label18: TextStyle = TextStyle(
        fontFamily = Pretendard,
        fontWeight = FontWeight.W500,
        fontSize = 18.sp,
        lineHeight = (28f / 18f).em,
        letterSpacing = (0).em,
        lineHeightStyle = CanonLineHeightStyle,
    )
    val label18Semibold: TextStyle = TextStyle(
        fontFamily = Pretendard,
        fontWeight = FontWeight.W600,
        fontSize = 18.sp,
        lineHeight = (28f / 18f).em,
        letterSpacing = (0).em,
        lineHeightStyle = CanonLineHeightStyle,
    )
    val label18Strong: TextStyle = TextStyle(
        fontFamily = Pretendard,
        fontWeight = FontWeight.W600,
        fontSize = 18.sp,
        lineHeight = (28f / 18f).em,
        letterSpacing = (0).em,
        lineHeightStyle = CanonLineHeightStyle,
    )
    val caption10: TextStyle = TextStyle(
        fontFamily = Pretendard,
        fontWeight = FontWeight.W400,
        fontSize = 10.sp,
        lineHeight = (16f / 10f).em,
        letterSpacing = (0).em,
        lineHeightStyle = CanonLineHeightStyle,
    )
    val caption11: TextStyle = TextStyle(
        fontFamily = Pretendard,
        fontWeight = FontWeight.W400,
        fontSize = 11.sp,
        lineHeight = (18f / 11f).em,
        letterSpacing = (0).em,
        lineHeightStyle = CanonLineHeightStyle,
    )
    val caption12: TextStyle = TextStyle(
        fontFamily = Pretendard,
        fontWeight = FontWeight.W400,
        fontSize = 12.sp,
        lineHeight = (20f / 12f).em,
        letterSpacing = (0).em,
        lineHeightStyle = CanonLineHeightStyle,
    )
}
