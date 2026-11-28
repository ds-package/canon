import SwiftUI

/// ``CanonButton``의 시각적 강조다.
///
/// variant는 색이 아니라 액션의 쓰임을 나타낸다. 정보, 긍정, 경고 상태를 보여 주려고
/// variant를 쓰지 않는다. 상태는 feedback 컴포넌트가 담당한다(Canon에는 아직 없다).
public enum CanonButtonVariant: Hashable, Sendable {
    /// 화면의 대표 액션이다. 한 영역에 하나만 둔다.
    case primary
    /// 대표 액션보다 우선순위가 낮은 액션이다. 기본값이다.
    case secondary
    /// toolbar 액션처럼 배경 강조가 없는 액션이다.
    case quiet
    /// 삭제처럼 되돌리기 어려운 액션이다.
    case destructive
}

/// ``CanonIconButton``의 시각적 강조다.
///
/// 아이콘만 있는 위험 액션은 잘못 누르기 쉬워서 `destructive`가 없다. 위험 액션은
/// 보이는 label이 있는 ``CanonButton``의 ``CanonButtonVariant/destructive``를 쓴다.
public enum CanonIconButtonVariant: Hashable, Sendable {
    /// 화면의 대표 액션이다. 한 영역에 하나만 둔다.
    case primary
    /// 대표 액션보다 우선순위가 낮은 액션이다. 기본값이다.
    case secondary
    /// toolbar 액션처럼 배경 강조가 없는 액션이다.
    case quiet

    /// 같은 이름의 Button variant다. 색과 상태 규칙은 Button과 같다.
    var buttonVariant: CanonButtonVariant {
        switch self {
        case .primary: .primary
        case .secondary: .secondary
        case .quiet: .quiet
        }
    }
}

/// ``CanonButton``이나 ``CanonIconButton``의 밀도다.
///
/// 크기는 최소 높이와 간격을 정한다. 높이는 Dynamic Type에 따라 커지고, 터치 영역은
/// 어떤 크기에서도 44 pt 아래로 내려가지 않는다. 모바일에는 `xs` 크기가 없다.
public enum CanonButtonSize: Hashable, Sendable {
    /// 밀도 높은 도구 영역이다. 모바일 화면의 주 액션에는 쓰지 않는다.
    case sm
    /// 중간 크기다.
    case md
    /// 기본 크기다.
    case lg
}

/// ``CanonIconButton``의 외곽선이다.
public enum CanonIconButtonShape: Hashable, Sendable {
    /// 둥근 사각형이다. 기본값이다.
    case square
    /// 원이다.
    case round
}
