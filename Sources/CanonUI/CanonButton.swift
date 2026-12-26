import CanonTokens
import SwiftUI

/// 현재 화면에서 액션을 실행하고 보이는 텍스트 label을 가진 버튼이다.
///
/// ### 언제 쓰나
/// - 지금 액션을 실행한다: 저장, 제출, 확인, 삭제.
///
/// ### 쓰지 않는 경우
/// - 아이콘만 보인다: ``CanonIconButton``을 쓴다.
/// - 다른 곳으로 이동한다: 버튼이 아니라 navigation link를 쓴다.
/// - 설정을 켜거나 끈다: `CanonSwitch`를 쓴다. 약관에 동의한다: `CanonCheckbox`를 쓴다. 두 컴포넌트는 Canon에 아직 없다.
/// - 상태를 보여 준다: feedback 컴포넌트를 쓴다(Canon에는 아직 없다).
///
/// ### 제약
/// - 버튼을 사용할 수 없게 하려면 `.disabled(true)`를 적용한다. Canon은 네이티브 environment 값을 읽는다.
/// - `pending`이 `true`이거나 view가 disabled인 동안 `action`은 실행되지 않는다.
/// - `label`은 비어 있으면 안 된다(debug assertion).
/// - `pending`이 `true`이면 `pendingLabel`은 비어 있으면 안 된다(debug assertion).
/// - 아이콘은 장식이다. 액션 이름은 label이 나타낸다.
///
/// ### 접근성
/// - 보이는 label이 accessibility label이다. 중복된 `.accessibilityLabel`을 붙이지 않는다.
/// - pending 동안 버튼은 label과 focus를 유지하고 `pendingLabel`을 accessibility value로 노출한다.
/// - 터치 영역은 모든 크기에서 최소 44 × 44 pt다.
///
/// ### 예시
/// ```swift
/// CanonButton("Save changes", variant: .primary) { save() }
/// CanonButton("Delete", variant: .destructive, pending: isDeleting) { delete() }
/// ```
public struct CanonButton: View {
    let label: String
    let variant: CanonButtonVariant
    let size: CanonButtonSize
    let leadingIcon: Image?
    let trailingIcon: Image?
    let pending: Bool
    let pendingLabel: String
    let action: () -> Void

    /// 텍스트 버튼을 만든다.
    ///
    /// - Parameters:
    ///   - label: 보이는 액션 이름이다. 예: "Save changes". 비어 있으면 안 된다.
    ///   - variant: 액션의 강조다. 기본값은 ``CanonButtonVariant/secondary``다.
    ///   - size: 밀도다. 기본값은 ``CanonButtonSize/lg``다.
    ///   - leadingIcon: label 앞의 장식 아이콘이다. 아이콘이 없으면 생략한다.
    ///   - trailingIcon: label 뒤의 장식 아이콘이다. 아이콘이 없으면 생략한다.
    ///   - pending: 액션의 비동기 작업이 실행되는 동안 `true`다. `action`을 막고 진행 상태를 보여 준다.
    ///   - pendingLabel: 보조 기술이 읽는 진행 상태 이름이다. 기본값은 "Loading"이다. 영어가 아닌 앱에서는 번역한다.
    ///   - action: 사용자가 버튼을 탭할 때 실행할 액션이다.
    public init(
        _ label: String,
        variant: CanonButtonVariant = .secondary,
        size: CanonButtonSize = .lg,
        leadingIcon: Image? = nil,
        trailingIcon: Image? = nil,
        pending: Bool = false,
        pendingLabel: String = "Loading",
        action: @escaping () -> Void
    ) {
        let problems = canonButtonProblems(label: label, accessibilityLabel: nil, pending: pending, pendingLabel: pendingLabel)
        assert(problems.isEmpty, problems.joined(separator: "; "))
        self.label = label
        self.variant = variant
        self.size = size
        self.leadingIcon = leadingIcon
        self.trailingIcon = trailingIcon
        self.pending = pending
        self.pendingLabel = pendingLabel
        self.action = action
    }

    public var body: some View {
        Button {
            if !pending { action() }
        } label: {
            HStack(spacing: CanonSpacing.spacing100) {
                if let leadingIcon { CanonButtonIcon(image: leadingIcon) }
                Text(label)
                    .canonTextStyle(CanonButtonMetrics(size).textStyle)
                    .multilineTextAlignment(.center)
                if let trailingIcon { CanonButtonIcon(image: trailingIcon) }
            }
        }
        .buttonStyle(CanonButtonStyle(variant: variant, size: size, iconShape: nil, pending: pending))
        .modifier(CanonPendingAccessibility(pending: pending, pendingLabel: pendingLabel))
    }
}
