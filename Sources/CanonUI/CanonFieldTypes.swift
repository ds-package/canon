import SwiftUI

/// Canon field의 밀도다: ``CanonTextField``. Select, TextArea, NumberField도 같은 값을 쓴다(Canon에 아직 없다).
///
/// 크기는 최소 높이와 간격을 정한다. 높이는 Dynamic Type에 따라 커지고, 터치 영역은
/// 44 pt 아래로 내려가지 않는다.
public enum CanonFieldSize: Hashable, Sendable {
    /// 밀도 높은 레이아웃이다.
    case sm
    /// 기본 크기다.
    case md
    /// 눈에 띄어야 하는 field다.
    case lg
}

/// ``CanonTextField``가 받는 텍스트의 종류다. 키보드, 자동 수정, 보안 입력을 정한다.
public enum CanonTextFieldType: Hashable, Sendable {
    /// 일반 텍스트다. 기본값이다.
    case text
    /// 검색어다.
    case search
    /// 이메일 주소다.
    case email
    /// 보안 입력으로 받는 비밀번호다.
    case password
    /// URL이다.
    case url
    /// 전화번호다.
    case tel
}
