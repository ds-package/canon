package canon.tokens

import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight

/**
 * 번들한 Pretendard 1.3.9 static OTF 네 개로 만든 글꼴 계열이다.
 *
 * 생성된 [CanonTypography]의 모든 스타일이 이 계열을 쓴다. 파일은 수정하지 않은 원본이고
 * 라이선스는 SIL OFL 1.1이다(docs/decisions/mobile-tokens.md 결정 14).
 */
internal val Pretendard: FontFamily = FontFamily(
    Font(R.font.pretendard_regular, FontWeight.W400),
    Font(R.font.pretendard_medium, FontWeight.W500),
    Font(R.font.pretendard_semibold, FontWeight.W600),
    Font(R.font.pretendard_bold, FontWeight.W700),
)
