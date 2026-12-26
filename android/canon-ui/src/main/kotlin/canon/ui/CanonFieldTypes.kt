package canon.ui

/**
 * Canon field의 밀도다: [CanonTextField]. Select, TextArea, NumberField도 같은 값을 쓴다(Canon에 아직 없다).
 *
 * 크기는 최소 높이와 간격을 정한다. 높이는 글꼴 배율에 따라 커지고, 터치 영역은
 * 48 dp 아래로 내려가지 않는다.
 */
enum class CanonFieldSize {
    /** 밀도 높은 레이아웃이다. */
    Sm,
    /** 기본 크기다. */
    Md,
    /** 눈에 띄어야 하는 field다. */
    Lg,
}

/** [CanonTextField]가 받는 텍스트의 종류다. 키보드, 자동 수정, 보안 입력을 정한다. */
enum class CanonTextFieldType {
    /** 일반 텍스트다. 기본값이다. */
    Text,
    /** 검색어다. */
    Search,
    /** 이메일 주소다. */
    Email,
    /** 보안 입력으로 받는 비밀번호다. */
    Password,
    /** URL이다. */
    Url,
    /** 전화번호다. */
    Tel,
}
