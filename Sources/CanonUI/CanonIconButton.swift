import CanonTokens
import SwiftUI

/// 아이콘만 보여 주고 현재 화면에서 액션을 실행하는 버튼이다.
///
/// ### 언제 쓰나
/// - 닫기나 더 보기처럼 아이콘만으로 뜻이 분명한 익숙한 액션이다.
///
/// ### 쓰지 않는 경우
/// - 액션에 보이는 이름이 필요하다: ``CanonButton``을 쓴다.
/// - 이동하거나 설정을 전환한다: navigation link나 `CanonSwitch`를 쓴다(`CanonSwitch`는 Canon에 아직 없다).
///
/// ### 제약
/// - `accessibilityLabel`은 initializer가 요구하며 비어 있으면 안 된다(debug assertion).
/// - `pending`이 `true`이면 `pendingLabel`은 비어 있으면 안 된다(debug assertion).
/// - 버튼을 사용할 수 없게 하려면 `.disabled(true)`를 적용한다.
/// - `pending`이 `true`이거나 view가 disabled인 동안 `action`은 실행되지 않는다.
///
/// ### 접근성
/// - `accessibilityLabel`이 버튼의 유일한 이름이다. 액션을 쓴다. 예: "Close".
/// - 아이콘은 보조 기술에서 숨겨진다.
/// - pending 동안 버튼은 이름과 focus를 유지하고 `pendingLabel`을 accessibility value로 노출한다.
/// - 터치 영역은 모든 크기에서 최소 44 × 44 pt다.
///
/// ### 예시
/// ```swift
/// CanonIconButton(Image("x"), accessibilityLabel: "Close") { dismiss() }
/// ```
public struct CanonIconButton: View {
    let icon: Image
    let accessibilityLabel: String
    let variant: CanonIconButtonVariant
    let shape: CanonIconButtonShape
    let size: CanonButtonSize
    let pending: Bool
    let pendingLabel: String
    let action: () -> Void

    /// 아이콘만 있는 버튼을 만든다.
    ///
    /// - Parameters:
    ///   - icon: 장식 아이콘이다. 크기와 색은 Canon이 정한다.
    ///   - accessibilityLabel: 보조 기술이 읽는 액션 이름이다. 필수이며 비어 있으면 안 된다.
    ///   - variant: 액션의 강조다. 기본값은 ``CanonIconButtonVariant/secondary``다.
    ///   - shape: 외곽선이다. 기본값은 ``CanonIconButtonShape/square``다.
    ///   - size: 밀도다. 기본값은 ``CanonButtonSize/lg``다.
    ///   - pending: 액션의 비동기 작업이 실행되는 동안 `true`다. `action`을 막고 진행 상태를 보여 준다.
    ///   - pendingLabel: 보조 기술이 읽는 진행 상태 이름이다. 기본값은 "Loading"이다.
    ///   - action: 사용자가 버튼을 탭할 때 실행할 액션이다.
    public init(
        _ icon: Image,
        accessibilityLabel: String,
        variant: CanonIconButtonVariant = .secondary,
        shape: CanonIconButtonShape = .square,
        size: CanonButtonSize = .lg,
        pending: Bool = false,
        pendingLabel: String = "Loading",
        action: @escaping () -> Void
    ) {
        let problems = canonButtonProblems(label: nil, accessibilityLabel: accessibilityLabel, pending: pending, pendingLabel: pendingLabel)
        assert(problems.isEmpty, problems.joined(separator: "; "))
        self.icon = icon
        self.accessibilityLabel = accessibilityLabel
        self.variant = variant
        self.shape = shape
        self.size = size
        self.pending = pending
        self.pendingLabel = pendingLabel
        self.action = action
    }

    public var body: some View {
        Button {
            if !pending { action() }
        } label: {
            CanonButtonIcon(image: icon)
        }
        .buttonStyle(CanonButtonStyle(variant: variant.buttonVariant, size: size, iconShape: shape, pending: pending))
        .accessibilityLabel(Text(accessibilityLabel))
        .modifier(CanonPendingAccessibility(pending: pending, pendingLabel: pendingLabel))
    }
}
