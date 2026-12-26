import SwiftUI

/// Canon form control이 보여 주는 검증 결과다.
///
/// 이 타입은 Canon property `invalid`와 `errorMessage`를 함께 담으므로, 오류 메시지 없는
/// invalid control은 표현할 수 없다. Canon은 값을 직접 검증하지 않는다. 값이 invalid인지는
/// 호출 코드가 정한다.
///
/// ### 제약
/// - `errorMessage`는 값을 고치는 방법을 알려 주는 비어 있지 않은 메시지여야 한다.
///   빈 메시지는 debug assertion을 일으킨다.
/// - 시각적 강조나 경고에 ``invalid(errorMessage:)``를 쓰지 않는다.
///
/// ### 예시
/// ```swift
/// CanonTextField("Email", text: $email,
///                validation: email.isEmpty ? .invalid(errorMessage: "Enter your email.") : .valid)
/// ```
public enum CanonValidation: Hashable, Sendable {
    /// 값이 허용된다. 기본값이다.
    case valid
    /// 값이 검증에 실패했다. control은 `errorMessage`를 보여 주고 invalid 상태를 보조 기술에 알린다.
    case invalid(errorMessage: String)
}
