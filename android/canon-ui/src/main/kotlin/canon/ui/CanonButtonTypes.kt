package canon.ui

/**
 * [CanonButton]의 시각적 강조다.
 *
 * variant는 색이 아니라 액션의 쓰임을 나타낸다. 정보, 긍정, 경고 상태를 보여 주려고
 * variant를 쓰지 않는다. 상태는 feedback 컴포넌트가 담당한다(Canon에는 아직 없다).
 */
enum class CanonButtonVariant {
    /** 화면의 대표 액션이다. 한 영역에 하나만 둔다. */
    Primary,
    /** 대표 액션보다 우선순위가 낮은 액션이다. 기본값이다. */
    Secondary,
    /** toolbar 액션처럼 배경 강조가 없는 액션이다. */
    Quiet,
    /** 삭제처럼 되돌리기 어려운 액션이다. */
    Destructive,
}

/**
 * [CanonIconButton]의 시각적 강조다.
 *
 * 아이콘만 있는 위험 액션은 잘못 누르기 쉬워서 `Destructive`가 없다. 위험 액션은
 * 보이는 label이 있는 [CanonButton]의 [CanonButtonVariant.Destructive]를 쓴다.
 */
enum class CanonIconButtonVariant {
    /** 화면의 대표 액션이다. 한 영역에 하나만 둔다. */
    Primary,
    /** 대표 액션보다 우선순위가 낮은 액션이다. 기본값이다. */
    Secondary,
    /** toolbar 액션처럼 배경 강조가 없는 액션이다. */
    Quiet,
    ;

    /** 같은 이름의 Button variant다. 색과 상태 규칙은 Button과 같다. */
    internal val buttonVariant: CanonButtonVariant
        get() = when (this) {
            Primary -> CanonButtonVariant.Primary
            Secondary -> CanonButtonVariant.Secondary
            Quiet -> CanonButtonVariant.Quiet
        }
}

/**
 * [CanonButton]이나 [CanonIconButton]의 밀도다.
 *
 * 크기는 최소 높이와 간격을 정한다. 높이는 글꼴 배율에 따라 커지고, 터치 영역은
 * 어떤 크기에서도 48 dp 아래로 내려가지 않는다. 모바일에는 `xs` 크기가 없다.
 */
enum class CanonButtonSize {
    /** 밀도 높은 도구 영역이다. 모바일 화면의 주 액션에는 쓰지 않는다. */
    Sm,
    /** 중간 크기다. */
    Md,
    /** 기본 크기다. */
    Lg,
}

/** [CanonIconButton]의 외곽선이다. */
enum class CanonIconButtonShape {
    /** 둥근 사각형이다. 기본값이다. */
    Square,
    /** 원이다. */
    Round,
}
