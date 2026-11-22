package canon.ui

import androidx.compose.runtime.Immutable

/**
 * Canon form control이 보여 주는 검증 결과다.
 *
 * 이 타입은 Canon property `invalid`와 `errorMessage`를 함께 담으므로, 오류 메시지 없는
 * invalid control은 표현할 수 없다. Canon은 값을 직접 검증하지 않는다. 값이 invalid인지는
 * 호출 코드가 정한다.
 *
 * ### 제약
 * - `errorMessage`는 값을 고치는 방법을 알려 주는 비어 있지 않은 메시지여야 한다.
 *   빈 메시지는 debug check에 실패한다.
 * - 시각적 강조나 경고에 [Invalid]를 쓰지 않는다.
 *
 * ### 예시
 * ```kotlin
 * CanonTextField(
 *     value = email, onValueChange = { email = it }, label = "Email",
 *     validation = if (email.isEmpty()) CanonValidation.Invalid("Enter your email.") else CanonValidation.Valid,
 * )
 * ```
 */
@Immutable
sealed interface CanonValidation {
    /** 값이 허용된다. 기본값이다. */
    data object Valid : CanonValidation

    /**
     * 값이 검증에 실패했다. control은 [errorMessage]를 보여 주고 invalid 상태를 보조 기술에 알린다.
     *
     * @property errorMessage 값을 고치는 방법이다. 비어 있으면 안 된다.
     */
    data class Invalid(val errorMessage: String) : CanonValidation
}
