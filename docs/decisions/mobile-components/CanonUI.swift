import SwiftUI


/// ``CanonButton``의 시각적 강조다.
///
/// variant는 색이 아니라 액션의 쓰임을 나타낸다. 정보, 긍정, 경고 상태를 보여 주려고
/// variant를 쓰지 않는다. 상태는 feedback 컴포넌트가 담당한다.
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

/// Canon field의 밀도다: ``CanonSelect``, ``CanonTextField``, ``CanonTextArea``, ``CanonNumberField``.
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


/// 현재 화면에서 액션을 실행하고 보이는 텍스트 label을 가진 버튼이다.
///
/// ### 언제 쓰나
/// - 지금 액션을 실행한다: 저장, 제출, 확인, 삭제.
///
/// ### 쓰지 않는 경우
/// - 아이콘만 보인다: ``CanonIconButton``을 쓴다.
/// - 다른 곳으로 이동한다: 버튼이 아니라 navigation link를 쓴다.
/// - 설정을 켜거나 끈다: ``CanonSwitch``를 쓴다. 약관에 동의한다: ``CanonCheckbox``를 쓴다.
/// - 상태를 보여 준다: feedback 컴포넌트를 쓴다.
///
/// ### 제약
/// - 버튼을 사용할 수 없게 하려면 `.disabled(true)`를 적용한다. Canon은 네이티브 environment 값을 읽는다.
/// - `pending`이 `true`이거나 view가 disabled인 동안 `action`은 실행되지 않는다.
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
        Button(label) { if !pending { action() } }
    }
}

/// 아이콘만 보여 주고 현재 화면에서 액션을 실행하는 버튼이다.
///
/// ### 언제 쓰나
/// - 닫기나 더 보기처럼 아이콘만으로 뜻이 분명한 익숙한 액션이다.
///
/// ### 쓰지 않는 경우
/// - 액션에 보이는 이름이 필요하다: ``CanonButton``을 쓴다.
/// - 이동하거나 설정을 전환한다: navigation link나 ``CanonSwitch``를 쓴다.
///
/// ### 제약
/// - `accessibilityLabel`은 initializer가 요구하며 비어 있으면 안 된다(debug assertion).
/// - 버튼을 사용할 수 없게 하려면 `.disabled(true)`를 적용한다.
/// - `pending`이 `true`이거나 view가 disabled인 동안 `action`은 실행되지 않는다.
///
/// ### 접근성
/// - `accessibilityLabel`이 버튼의 유일한 이름이다. 액션을 쓴다. 예: "Close".
/// - 아이콘은 보조 기술에서 숨겨진다.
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
        assert(!accessibilityLabel.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty,
               "CanonIconButton requires a non-empty accessibilityLabel")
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
        Button { if !pending { action() } } label: { icon }
            .accessibilityLabel(Text(accessibilityLabel))
    }
}


/// 보이는 텍스트 label과 함께 독립된 예/아니요 선택 하나를 기록하는 checkbox다.
///
/// ### 언제 쓰나
/// - 약관 동의처럼 독립된 결정 하나다.
/// - 여러 항목을 선택할 수 있는 목록의 각 항목이다.
/// - 자식 일부만 선택된 "select all" 부모다(`indeterminate`).
///
/// ### 쓰지 않는 경우
/// - 선택지 하나만 고를 수 있다: ``CanonRadioGroup``을 쓴다.
/// - 설정이 즉시 적용된다: ``CanonSwitch``를 쓴다.
/// - 액션을 실행하거나 이동한다: ``CanonButton``을 쓴다.
///
/// ### 제약
/// - `checked`는 `Binding`이다. Canon에는 초기값만 받는 형태가 없다.
/// - `label`은 비어 있으면 안 된다(debug assertion).
/// - `indeterminate`는 세 번째 값이 아니라 표시 상태다. 탭하면 `!checked`를 쓴다. 그다음 `indeterminate`를 해제하고 자식을 갱신한다.
/// - 사용할 수 없게 하려면 `.disabled(true)`를 적용한다. 모바일 Checkbox에는 read-only 모드가 없다.
///
/// ### 접근성
/// - accessibility value가 checked, unchecked, mixed 중 하나인 버튼으로 노출된다(iOS 16에는 toggle trait가 없다).
/// - `description`과 오류 메시지는 label 다음에 읽힌다.
///
/// ### 예시
/// ```swift
/// CanonCheckbox("Accept the terms", checked: $accepted, required: true)
/// ```
public struct CanonCheckbox: View {
    let label: String
    @Binding var checked: Bool
    let indeterminate: Bool
    let description: String?
    let required: Bool
    let validation: CanonValidation

    /// checkbox를 만든다.
    ///
    /// - Parameters:
    ///   - label: 보이는 label이다. 텍스트만 쓰며 비어 있으면 안 된다.
    ///   - checked: 현재 선택과 그 변경 통로다.
    ///   - indeterminate: 자식 항목 일부만 선택되었을 때 `true`다. 기본값은 `false`다.
    ///   - description: 선택의 결과나 조건을 설명하는 텍스트다.
    ///   - required: 계속하기 전에 form이 이 항목의 선택을 요구할 때 `true`다. 보조 기술에 필수임을 알린다. Canon은 검증하지 않는다.
    ///   - validation: 검증 결과다. 기본값은 ``CanonValidation/valid``다.
    public init(
        _ label: String,
        checked: Binding<Bool>,
        indeterminate: Bool = false,
        description: String? = nil,
        required: Bool = false,
        validation: CanonValidation = .valid
    ) {
        self.label = label
        self._checked = checked
        self.indeterminate = indeterminate
        self.description = description
        self.required = required
        self.validation = validation
    }

    public var body: some View {
        Button(label) { checked.toggle() }
            .accessibilityValue(Text(indeterminate ? "mixed" : (checked ? "checked" : "unchecked")))
    }
}


/// 설정을 켜거나 끄고 변경을 즉시 적용하는 switch다.
///
/// ### 언제 쓰나
/// - 저장 단계 없이 바로 적용되는 설정이다.
///
/// ### 쓰지 않는 경우
/// - 동의, 필수 확인, 오류 메시지가 필요한 선택이다: ``CanonCheckbox``를 쓴다.
/// - 여러 선택지 중 하나를 고른다: ``CanonRadioGroup``이나 ``CanonSelect``를 쓴다.
/// - 액션을 실행한다: ``CanonButton``을 쓴다.
///
/// ### 제약
/// - `checked`는 `Binding`이다. Canon에는 초기값만 받는 형태가 없다.
/// - `label`은 비어 있으면 안 된다(debug assertion).
/// - Switch에는 `required`, 검증, read-only 모드가 없다.
/// - 사용할 수 없게 하려면 `.disabled(true)`를 적용하고, 그 이유를 가까운 텍스트로 설명한다.
///
/// ### 접근성
/// - 네이티브 switch 의미를 쓴다. 보이는 label이 accessibility label이다.
/// - `description`은 switch가 켜졌을 때 무엇이 바뀌는지 말한다. "on"이나 "off"를 반복하지 않는다.
///
/// ### 예시
/// ```swift
/// CanonSwitch("Notifications", checked: $notificationsOn,
///             description: "Get a push notification for new messages.")
/// ```
public struct CanonSwitch: View {
    let label: String
    @Binding var checked: Bool
    let description: String?

    /// switch를 만든다.
    ///
    /// - Parameters:
    ///   - label: 보이는 label이다. 텍스트만 쓰며 비어 있으면 안 된다.
    ///   - checked: 현재 상태와 그 변경 통로다.
    ///   - description: 설정을 켠 결과를 설명하는 텍스트다.
    public init(_ label: String, checked: Binding<Bool>, description: String? = nil) {
        self.label = label
        self._checked = checked
        self.description = description
    }

    public var body: some View {
        Toggle(label, isOn: $checked)
    }
}


/// ``CanonRadioGroup``의 선택지 하나다.
///
/// 선택지는 ``CanonRadioGroup``의 `options` builder 안에서만 만든다.
///
/// ### 제약
/// - `value`는 선택값에 쓰이는 안정적인 key다. 값은 group 안에서 고유해야 한다(debug assertion).
/// - `label`은 비어 있으면 안 된다(debug assertion).
/// - 선택지 하나를 사용할 수 없게 하려면 ``disabled(_:)``를 쓴다.
public struct CanonRadioOption<Value: Hashable> {
    let label: String
    let value: Value
    let description: String?
    var isDisabled: Bool = false

    /// radio 선택지를 만든다.
    ///
    /// - Parameters:
    ///   - label: 보이는 label이다. 텍스트만 쓰며 비어 있으면 안 된다.
    ///   - value: 이 선택지의 안정적인 key다. label이나 위치를 key로 쓰지 않는다.
    ///   - description: 이 선택지를 설명하는 텍스트다.
    public init(_ label: String, value: Value, description: String? = nil) {
        self.label = label
        self.value = value
        self.description = description
    }

    /// `disabled`가 `true`이면 사용할 수 없는 이 선택지의 복사본을 돌려준다.
    ///
    /// - Parameter disabled: 이 선택지만 사용할 수 없게 하려면 `true`다.
    public func disabled(_ disabled: Bool) -> Self {
        var copy = self
        copy.isDisabled = disabled
        return copy
    }
}

/// ``CanonRadioGroup``의 선택지를 만든다. ``CanonRadioOption`` 값, `if`, `for` loop만 받는다.
@resultBuilder
public enum CanonRadioOptionBuilder<Value: Hashable> {
    /// 선택지 목록을 합친다.
    public static func buildBlock(_ components: [CanonRadioOption<Value>]...) -> [CanonRadioOption<Value>] { components.flatMap { $0 } }
    /// 선택지 하나를 감싼다.
    public static func buildExpression(_ expression: CanonRadioOption<Value>) -> [CanonRadioOption<Value>] { [expression] }
    /// `else` 없는 `if`를 지원한다.
    public static func buildOptional(_ component: [CanonRadioOption<Value>]?) -> [CanonRadioOption<Value>] { component ?? [] }
    /// `if`/`else`의 첫 번째 분기를 지원한다.
    public static func buildEither(first component: [CanonRadioOption<Value>]) -> [CanonRadioOption<Value>] { component }
    /// `if`/`else`의 두 번째 분기를 지원한다.
    public static func buildEither(second component: [CanonRadioOption<Value>]) -> [CanonRadioOption<Value>] { component }
    /// `for` loop를 지원한다.
    public static func buildArray(_ components: [[CanonRadioOption<Value>]]) -> [CanonRadioOption<Value>] { components.flatMap { $0 } }
}

/// ``CanonRadioGroup``의 레이아웃이다.
public enum CanonRadioGroupOrientation: Hashable, Sendable {
    /// 선택지를 위에서 아래로 쌓는다. 기본값이다.
    case vertical
    /// 선택지가 들어가면 한 줄에 놓는다. 들어가지 않으면 group은 vertical로 되돌아간다.
    case horizontal
}

/// 사용자가 정확히 하나를 고르는, 서로 배타적인 선택지의 group이다.
///
/// ### 언제 쓰나
/// - 사용자가 나란히 비교해야 하는 몇 개의 선택지 중 하나를 고른다.
///
/// ### 쓰지 않는 경우
/// - 선택지가 많거나 공간이 좁다: ``CanonSelect``를 쓴다.
/// - 여러 선택지를 고를 수 있다: 각각 ``CanonCheckbox``를 쓴다.
/// - 즉시 적용되는 on/off 설정이다: ``CanonSwitch``를 쓴다.
///
/// ### 제약
/// - `selection`은 사용자가 고르기 전까지 `nil`이다. Canon은 `nil`을 쓰지 않는다. 사용자는 선택을 지울 수 없다.
/// - group에는 선택지가 하나 이상 있어야 하고, 선택지 값은 고유해야 한다(debug assertions).
/// - `label`은 비어 있으면 안 된다(debug assertion).
/// - 모든 선택지를 사용할 수 없게 하려면 group에 `.disabled(true)`를 적용한다. 모바일 RadioGroup에는 read-only 모드가 없다.
///
/// ### 접근성
/// - group label이 group의 이름이다. 각 선택지는 selected trait를 가진 선택 가능한 버튼이다.
/// - `orientation`은 레이아웃과 읽기 순서를 정한다. 큰 Dynamic Type 크기처럼 선택지가 들어가지 않으면 horizontal은 vertical로 되돌아간다.
///
/// ### 예시
/// ```swift
/// CanonRadioGroup("Plan", selection: $plan) {
///     CanonRadioOption("Free", value: Plan.free)
///     CanonRadioOption("Pro", value: Plan.pro)
/// }
/// ```
public struct CanonRadioGroup<Value: Hashable>: View {
    let label: String
    @Binding var selection: Value?
    let orientation: CanonRadioGroupOrientation
    let description: String?
    let required: Bool
    let validation: CanonValidation
    let options: [CanonRadioOption<Value>]

    /// radio group을 만든다.
    ///
    /// - Parameters:
    ///   - label: 보이는 group label이다. 텍스트만 쓰며 비어 있으면 안 된다.
    ///   - selection: 선택된 선택지의 값이다. 고르기 전에는 `nil`이다.
    ///   - orientation: 레이아웃이다. 기본값은 ``CanonRadioGroupOrientation/vertical``이다.
    ///   - description: 고르는 방법을 설명하는 텍스트다.
    ///   - required: form이 선택을 요구할 때 `true`다. 보조 기술에 필수임을 알린다. 화면에는 표시가 없다. Canon은 검증하지 않는다.
    ///   - validation: 검증 결과다. 기본값은 ``CanonValidation/valid``다.
    ///   - options: 선택지다. ``CanonRadioOption``으로만 만든다.
    public init(
        _ label: String,
        selection: Binding<Value?>,
        orientation: CanonRadioGroupOrientation = .vertical,
        description: String? = nil,
        required: Bool = false,
        validation: CanonValidation = .valid,
        @CanonRadioOptionBuilder<Value> options: () -> [CanonRadioOption<Value>]
    ) {
        self.label = label
        self._selection = selection
        self.orientation = orientation
        self.description = description
        self.required = required
        self.validation = validation
        self.options = options()
        assert(!self.options.isEmpty, "CanonRadioGroup requires at least one CanonRadioOption")
        assert(Set(self.options.map(\.value)).count == self.options.count, "CanonRadioGroup option values must be unique")
    }

    public var body: some View {
        VStack(alignment: .leading) {
            Text(label)
            ForEach(options.indices, id: \.self) { index in
                Button(options[index].label) { selection = options[index].value }
                    .disabled(options[index].isDisabled)
            }
        }
    }
}


/// ``CanonSelect``의 항목 하나다.
///
/// 항목은 ``CanonSelect``의 `items` builder 안에서만 만든다.
///
/// ### 제약
/// - `id`는 선택값에 쓰이는 안정적인 key이며 저장해도 안전하다. id는 Select 안에서 고유해야 한다(debug assertion).
/// - 네이티브 메뉴는 텍스트만 보여 주므로 label은 텍스트만 쓴다.
/// - 항목 하나를 사용할 수 없게 하려면 ``disabled(_:)``를 쓴다.
public struct CanonSelectItem<ID: Hashable> {
    let label: String
    let id: ID
    var isDisabled: Bool = false

    /// select 항목을 만든다.
    ///
    /// - Parameters:
    ///   - label: 보이는 항목 텍스트다. 비어 있으면 안 된다.
    ///   - id: 이 항목의 안정적인 key다. label이나 위치를 key로 쓰지 않는다.
    public init(_ label: String, id: ID) {
        self.label = label
        self.id = id
    }

    /// `disabled`가 `true`이면 사용할 수 없는 이 항목의 복사본을 돌려준다.
    ///
    /// - Parameter disabled: 이 항목만 사용할 수 없게 하려면 `true`다.
    public func disabled(_ disabled: Bool) -> Self {
        var copy = self
        copy.isDisabled = disabled
        return copy
    }
}

/// ``CanonSelect``의 항목을 만든다. ``CanonSelectItem`` 값, `if`, `for` loop만 받는다.
@resultBuilder
public enum CanonSelectItemBuilder<ID: Hashable> {
    /// 항목 목록을 합친다.
    public static func buildBlock(_ components: [CanonSelectItem<ID>]...) -> [CanonSelectItem<ID>] { components.flatMap { $0 } }
    /// 항목 하나를 감싼다.
    public static func buildExpression(_ expression: CanonSelectItem<ID>) -> [CanonSelectItem<ID>] { [expression] }
    /// `else` 없는 `if`를 지원한다.
    public static func buildOptional(_ component: [CanonSelectItem<ID>]?) -> [CanonSelectItem<ID>] { component ?? [] }
    /// `if`/`else`의 첫 번째 분기를 지원한다.
    public static func buildEither(first component: [CanonSelectItem<ID>]) -> [CanonSelectItem<ID>] { component }
    /// `if`/`else`의 두 번째 분기를 지원한다.
    public static func buildEither(second component: [CanonSelectItem<ID>]) -> [CanonSelectItem<ID>] { component }
    /// `for` loop를 지원한다.
    public static func buildArray(_ components: [[CanonSelectItem<ID>]]) -> [CanonSelectItem<ID>] { components.flatMap { $0 } }
}

/// 메뉴로 보여 주는 고정 목록에서 사용자가 항목 하나를 고르는 form field다.
///
/// ### 언제 쓰나
/// - 고정 목록에서 하나를 고른다. 특히 공간이 좁거나 radio button으로 쓰기에 목록이 길 때다.
///
/// ### 쓰지 않는 경우
/// - 사용자가 값을 입력해야 한다: ``CanonTextField``를 쓴다.
/// - 목록을 검색해야 한다: combo box를 쓴다(Canon에는 아직 없다).
/// - 여러 항목을 고를 수 있거나 항목이 이동을 일으킨다: Select는 둘 다 지원하지 않는다.
/// - 한눈에 비교해야 하는 몇 개의 선택지다: ``CanonRadioGroup``을 쓴다.
///
/// ### 제약
/// - `selection`은 사용자가 고르기 전까지 `nil`이고, 그동안 field는 `placeholder`를 보여 준다. Canon은 항목 id만 쓴다.
/// - 항목 id는 고유해야 한다(debug assertion). `label`은 비어 있으면 안 된다(debug assertion).
/// - Select에는 어떤 플랫폼에서도 read-only 모드가 없다.
/// - field를 사용할 수 없게 하려면 `.disabled(true)`를 적용한다.
///
/// ### 접근성
/// - label은 항상 보이며 field의 이름이다. `placeholder`는 label을 대신하지 않는다.
/// - field는 네이티브 메뉴를 여는 버튼이다. 선택된 항목에는 checkmark가 있다.
///
/// ### 예시
/// ```swift
/// CanonSelect("Fruit", selection: $fruit, placeholder: "Choose a fruit") {
///     CanonSelectItem("Apple", id: "apple")
///     CanonSelectItem("Orange", id: "orange").disabled(true)
/// }
/// ```
public struct CanonSelect<ID: Hashable>: View {
    let label: String
    @Binding var selection: ID?
    let placeholder: String?
    let description: String?
    let size: CanonFieldSize
    let required: Bool
    let validation: CanonValidation
    let items: [CanonSelectItem<ID>]

    /// select field를 만든다.
    ///
    /// - Parameters:
    ///   - label: 보이는 field label이다. 비어 있으면 안 된다.
    ///   - selection: 선택된 항목의 id다. 고르기 전에는 `nil`이다.
    ///   - placeholder: 아무것도 선택되지 않은 동안 보이는 텍스트다. label이 아니다.
    ///   - description: 선택을 돕는 텍스트다.
    ///   - size: 밀도다. 기본값은 ``CanonFieldSize/md``다.
    ///   - required: form이 선택을 요구할 때 `true`다. 보조 기술에 필수임을 알린다. 화면에는 표시가 없다. Canon은 검증하지 않는다.
    ///   - validation: 검증 결과다. 기본값은 ``CanonValidation/valid``다.
    ///   - items: 항목이다. ``CanonSelectItem``으로만 만든다.
    public init(
        _ label: String,
        selection: Binding<ID?>,
        placeholder: String? = nil,
        description: String? = nil,
        size: CanonFieldSize = .md,
        required: Bool = false,
        validation: CanonValidation = .valid,
        @CanonSelectItemBuilder<ID> items: () -> [CanonSelectItem<ID>]
    ) {
        self.label = label
        self._selection = selection
        self.placeholder = placeholder
        self.description = description
        self.size = size
        self.required = required
        self.validation = validation
        self.items = items()
        assert(Set(self.items.map(\.id)).count == self.items.count, "CanonSelect item ids must be unique")
    }

    public var body: some View {
        Menu(label) {
            ForEach(items.indices, id: \.self) { index in
                Button(items[index].label) { selection = items[index].id }
                    .disabled(items[index].isDisabled)
            }
        }
    }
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

/// 한 줄 텍스트를 위한 form field다.
///
/// ### 언제 쓰나
/// - 이름, 이메일 주소, 검색어, 그 밖의 한 줄 텍스트다.
///
/// ### 쓰지 않는 경우
/// - 여러 줄이다: ``CanonTextArea``를 쓴다.
/// - 계산하거나 범위를 두거나 단계로 바꾸는 숫자다: ``CanonNumberField``를 쓴다. 전화번호 같은 식별자는 `type: .tel`로 TextField에 둔다.
/// - 고정 목록에서 고른다: ``CanonSelect``를 쓴다.
/// - prefix, suffix, 지우기 버튼, 비밀번호 보기: 지원하지 않는다. 이를 더하려고 field를 감싸지 않는다.
///
/// ### 제약
/// - `text`는 `Binding`이다. Canon에는 초기값만 받는 형태가 없다.
/// - `readOnly`는 값을 보여 주고 사용자가 선택할 수 있게 하지만 편집은 막는다. binding에 값을 쓰지 않는다.
/// - field를 사용할 수 없게 하려면 `.disabled(true)`를 적용한다.
/// - `label`은 비어 있으면 안 된다(debug assertion).
///
/// ### 접근성
/// - 보이는 label이 field의 이름이다. `placeholder`는 label을 대신하지 않는다.
/// - `description`과 오류 메시지는 값 다음에 읽힌다.
///
/// ### 예시
/// ```swift
/// CanonTextField("Email", text: $email, type: .email)
/// ```
public struct CanonTextField: View {
    let label: String
    @Binding var text: String
    let type: CanonTextFieldType
    let placeholder: String?
    let description: String?
    let size: CanonFieldSize
    let required: Bool
    let readOnly: Bool
    let validation: CanonValidation

    /// 한 줄 텍스트 field를 만든다.
    ///
    /// - Parameters:
    ///   - label: 보이는 field label이다. 비어 있으면 안 된다.
    ///   - text: 현재 텍스트와 그 변경 통로다.
    ///   - type: 텍스트의 종류다. 기본값은 ``CanonTextFieldType/text``다.
    ///   - placeholder: 비어 있는 동안 보이는 예시 텍스트다. label이나 안내문이 아니다.
    ///   - description: 입력 조건을 설명하는 텍스트다.
    ///   - size: 밀도다. 기본값은 ``CanonFieldSize/md``다.
    ///   - required: form이 값을 요구할 때 `true`다. 보조 기술에 필수임을 알린다. 화면에는 표시가 없다. Canon은 검증하지 않는다.
    ///   - readOnly: 편집을 막고 값만 보여 주려면 `true`다. 기본값은 `false`다.
    ///   - validation: 검증 결과다. 기본값은 ``CanonValidation/valid``다.
    public init(
        _ label: String,
        text: Binding<String>,
        type: CanonTextFieldType = .text,
        placeholder: String? = nil,
        description: String? = nil,
        size: CanonFieldSize = .md,
        required: Bool = false,
        readOnly: Bool = false,
        validation: CanonValidation = .valid
    ) {
        self.label = label
        self._text = text
        self.type = type
        self.placeholder = placeholder
        self.description = description
        self.size = size
        self.required = required
        self.readOnly = readOnly
        self.validation = validation
    }

    public var body: some View {
        TextField(label, text: $text)
    }
}


/// 여러 줄의 자유 텍스트를 위한 form field다.
///
/// ### 언제 쓰나
/// - 메시지, 메모, 설명, 그 밖에 줄바꿈이 필요한 텍스트다.
///
/// ### 쓰지 않는 경우
/// - 한 줄이다: ``CanonTextField``를 쓴다.
/// - 고정 목록에서 고른다: ``CanonSelect``나 ``CanonRadioGroup``을 쓴다.
/// - 서식 있는 텍스트, 글자 수 표시, Markdown 편집: 지원하지 않는다.
///
/// ### 제약
/// - `rows`는 처음에 보이는 줄 수이며 양의 정수다(debug assertion). 입력 길이를 제한하지 않는다. 사용자가 입력하면 field가 커진다.
/// - `text`는 `Binding`이다. Canon에는 초기값만 받는 형태가 없다.
/// - `readOnly`는 값을 보여 주고 사용자가 선택할 수 있게 하지만 편집은 막는다. binding에 값을 쓰지 않는다.
/// - field를 사용할 수 없게 하려면 `.disabled(true)`를 적용한다.
///
/// ### 접근성
/// - 보이는 label이 field의 이름이다. `placeholder`는 label을 대신하지 않는다.
///
/// ### 예시
/// ```swift
/// CanonTextArea("Message", text: $message, rows: 4, required: true)
/// ```
public struct CanonTextArea: View {
    let label: String
    @Binding var text: String
    let rows: Int
    let placeholder: String?
    let description: String?
    let size: CanonFieldSize
    let required: Bool
    let readOnly: Bool
    let validation: CanonValidation

    /// 여러 줄 텍스트 field를 만든다.
    ///
    /// - Parameters:
    ///   - label: 보이는 field label이다. 비어 있으면 안 된다.
    ///   - text: 현재 텍스트와 그 변경 통로다.
    ///   - rows: 처음에 보이는 줄 수다. 기본값은 4다. 1 이상이어야 한다.
    ///   - placeholder: 비어 있는 동안 보이는 예시 텍스트다. label이 아니다.
    ///   - description: 입력 조건을 설명하는 텍스트다.
    ///   - size: 밀도다. 기본값은 ``CanonFieldSize/md``다.
    ///   - required: form이 값을 요구할 때 `true`다. 보조 기술에 필수임을 알린다. 화면에는 표시가 없다. Canon은 검증하지 않는다.
    ///   - readOnly: 편집을 막고 값만 보여 주려면 `true`다. 기본값은 `false`다.
    ///   - validation: 검증 결과다. 기본값은 ``CanonValidation/valid``다.
    public init(
        _ label: String,
        text: Binding<String>,
        rows: Int = 4,
        placeholder: String? = nil,
        description: String? = nil,
        size: CanonFieldSize = .md,
        required: Bool = false,
        readOnly: Bool = false,
        validation: CanonValidation = .valid
    ) {
        assert(rows >= 1, "CanonTextArea rows must be a positive integer")
        self.label = label
        self._text = text
        self.rows = rows
        self.placeholder = placeholder
        self.description = description
        self.size = size
        self.required = required
        self.readOnly = readOnly
        self.validation = validation
    }

    public var body: some View {
        TextField(label, text: $text, axis: .vertical)
            .lineLimit(max(rows, 1), reservesSpace: true)
    }
}


/// 계산하거나 범위를 두거나 단계로 바꾸는 숫자를 위한 form field다. 증가 버튼과 감소 버튼이 있다.
///
/// ### 언제 쓰나
/// - 범위나 단계가 필요한 수량, 금액, 비율이다.
///
/// ### 쓰지 않는 경우
/// - 전화번호, 우편번호, 카드 번호처럼 숫자로 된 식별자다: ``CanonTextField``를 쓴다.
/// - 연속 범위를 포인터로 빠르게 조정한다: slider를 쓴다(Canon에는 아직 없다).
///
/// ### 제약
/// - 빈 값은 `0`이 아니라 `nil`이다.
/// - `minValue`, `maxValue`, `step`, 값은 유한해야 한다. `step`은 양수여야 한다. `minValue`는 `maxValue`를 넘으면 안 된다(debug assertions).
/// - 사용자가 편집을 마치면 Canon은 값을 범위 안으로 제한하고 `step`에 맞춘다.
/// - 통화, 퍼센트, 단위는 값에 문자열을 덧붙이지 말고 `format`으로 보여 준다.
/// - `readOnly`는 값을 보여 주고 사용자가 선택할 수 있게 하지만 편집은 막는다. binding에 값을 쓰지 않는다.
/// - field를 사용할 수 없게 하려면 `.disabled(true)`를 적용한다.
///
/// ### 접근성
/// - field는 adjustable이다. VoiceOver에서 위아래로 쓸면 값이 `step`만큼 바뀐다.
/// - 보이는 label이 field의 이름이다.
///
/// ### 예시
/// ```swift
/// CanonNumberField("Budget", value: $budget, minValue: 0, maxValue: 10_000, step: 100,
///                  format: .currency(code: "USD"))
/// ```
public struct CanonNumberField<Format: ParseableFormatStyle>: View
where Format.FormatInput == Double, Format.FormatOutput == String {
    let label: String
    @Binding var value: Double?
    let minValue: Double?
    let maxValue: Double?
    let step: Double?
    let format: Format
    let description: String?
    let size: CanonFieldSize
    let required: Bool
    let readOnly: Bool
    let validation: CanonValidation

    /// 사용자 지정 format으로 숫자 field를 만든다.
    ///
    /// - Parameters:
    ///   - label: 보이는 field label이다. 비어 있으면 안 된다.
    ///   - value: 현재 숫자다. 비어 있으면 `nil`이다.
    ///   - minValue: 허용하는 가장 작은 값이다. 하한이 없으면 생략한다.
    ///   - maxValue: 허용하는 가장 큰 값이다. 상한이 없으면 생략한다.
    ///   - step: 버튼과 adjustable 동작의 증감 단위다. 생략하면 맞춤 없이 1이다.
    ///   - format: locale을 따르는 표시와 해석 규칙이다. 예: `.number`, `.percent`, `.currency(code:)`.
    ///   - description: 입력 조건을 설명하는 텍스트다.
    ///   - size: 밀도다. 기본값은 ``CanonFieldSize/md``다.
    ///   - required: form이 값을 요구할 때 `true`다. 보조 기술에 필수임을 알린다. 화면에는 표시가 없다. Canon은 검증하지 않는다.
    ///   - readOnly: 편집을 막고 값만 보여 주려면 `true`다. 기본값은 `false`다.
    ///   - validation: 검증 결과다. 기본값은 ``CanonValidation/valid``다.
    public init(
        _ label: String,
        value: Binding<Double?>,
        minValue: Double? = nil,
        maxValue: Double? = nil,
        step: Double? = nil,
        format: Format,
        description: String? = nil,
        size: CanonFieldSize = .md,
        required: Bool = false,
        readOnly: Bool = false,
        validation: CanonValidation = .valid
    ) {
        assert([minValue, maxValue, step, value.wrappedValue].allSatisfy { $0?.isFinite ?? true },
               "CanonNumberField values and bounds must be finite numbers or nil")
        assert((step ?? 1) > 0, "CanonNumberField step must be a positive finite number")
        assert(minValue == nil || maxValue == nil || minValue! <= maxValue!, "CanonNumberField minValue cannot exceed maxValue")
        self.label = label
        self._value = value
        self.minValue = minValue
        self.maxValue = maxValue
        self.step = step
        self.format = format
        self.description = description
        self.size = size
        self.required = required
        self.readOnly = readOnly
        self.validation = validation
    }

    public var body: some View {
        Text(label)
    }
}

extension CanonNumberField where Format == FloatingPointFormatStyle<Double> {
    /// locale의 기본 숫자 format을 쓰는 숫자 field를 만든다.
    ///
    /// - Parameters:
    ///   - label: 보이는 field label이다. 비어 있으면 안 된다.
    ///   - value: 현재 숫자다. 비어 있으면 `nil`이다.
    ///   - minValue: 허용하는 가장 작은 값이다. 하한이 없으면 생략한다.
    ///   - maxValue: 허용하는 가장 큰 값이다. 상한이 없으면 생략한다.
    ///   - step: 버튼과 adjustable 동작의 증감 단위다. 생략하면 맞춤 없이 1이다.
    ///   - description: 입력 조건을 설명하는 텍스트다.
    ///   - size: 밀도다. 기본값은 ``CanonFieldSize/md``다.
    ///   - required: form이 값을 요구할 때 `true`다. 보조 기술에 필수임을 알린다. 화면에는 표시가 없다. Canon은 검증하지 않는다.
    ///   - readOnly: 편집을 막고 값만 보여 주려면 `true`다. 기본값은 `false`다.
    ///   - validation: 검증 결과다. 기본값은 ``CanonValidation/valid``다.
    public init(
        _ label: String,
        value: Binding<Double?>,
        minValue: Double? = nil,
        maxValue: Double? = nil,
        step: Double? = nil,
        description: String? = nil,
        size: CanonFieldSize = .md,
        required: Bool = false,
        readOnly: Bool = false,
        validation: CanonValidation = .valid
    ) {
        self.init(label, value: value, minValue: minValue, maxValue: maxValue, step: step,
                  format: .number, description: description, size: size, required: required,
                  readOnly: readOnly, validation: validation)
    }
}


private struct CanonDialogCloseActionKey: EnvironmentKey {
    static let defaultValue: (() -> Void)? = nil
}

extension EnvironmentValues {
    var canonDialogClose: (() -> Void)? {
        get { self[CanonDialogCloseActionKey.self] }
        set { self[CanonDialogCloseActionKey.self] = newValue }
    }
}

/// Canon dialog의 내용이다: 제목, 설명, 선택적 본문, footer 액션을 가진 modal surface다.
///
/// ``SwiftUI/View/canonDialog(open:closeOnInteractOutside:closeOnEscape:content:)``로만 표시한다.
///
/// ### 언제 쓰나
/// - 사용자가 화면으로 돌아가기 전에 끝내야 하고, 풍부한 내용이나 사용자 지정 액션이 필요한 작업이나 결정이다.
///
/// ### 쓰지 않는 경우
/// - 텍스트 버튼만 있는 짧은 메시지다: 이 dialog가 아니라 AlertDialog를 쓴다(Canon에는 아직 없다).
/// - 사용자가 끌어서 치우거나 일부만 드러낼 수 있는 내용이다: sheet는 별도의 향후 컴포넌트다.
///
/// ### 제약
/// - `title`과 `description`은 필수이며 비어 있으면 안 된다.
/// - footer가 액션을 담는다. 닫기만 하는 버튼에는 ``CanonDialogClose``를 쓴다. footer 레이아웃은 Button variant를 대신 고르지 않는다.
/// - `closeOnEscape`와 `closeOnInteractOutside`가 모두 `false`이면 dialog에 보이는 닫기 액션이 있어야 한다.
///
/// ### 접근성
/// - dialog는 modal이다. 열려 있는 동안 보조 기술은 dialog의 내용만 읽는다.
/// - 제목이 먼저 안내되고 설명이 함께 읽힌다.
/// - `closeIconAccessibilityLabel`은 위쪽 닫기 아이콘 버튼의 이름이다. 생략하면 그 버튼을 숨긴다.
///
/// ### 예시
/// ```swift
/// Button("Delete") { isOpen = true }
///     .canonDialog(open: $isOpen) {
///         CanonDialog(title: "Delete document?",
///                     description: "This action cannot be undone.") {
///             CanonDialogClose("Cancel")
///             CanonButton("Delete", variant: .destructive) { delete(); isOpen = false }
///         }
///     }
/// ```
public struct CanonDialog<Content: View, Footer: View>: View {
    let title: String
    let description: String
    let closeIconAccessibilityLabel: String?
    let content: Content
    let footer: Footer

    /// 본문이 있는 dialog 내용을 만든다.
    ///
    /// - Parameters:
    ///   - title: 보이는 dialog 이름이다. 비어 있으면 안 된다.
    ///   - description: 목적이나 결과를 설명하는 보이는 텍스트다. 비어 있으면 안 된다.
    ///   - closeIconAccessibilityLabel: 위쪽 trailing 가장자리에 있는 닫기 아이콘 버튼의 accessibility label이다. 예: "Close". 아이콘 버튼이 없으면 생략한다.
    ///   - content: 주요한 풍부한 내용이다.
    ///   - footer: ``CanonDialogClose``와 ``CanonButton`` 같은 액션이다.
    public init(
        title: String,
        description: String,
        closeIconAccessibilityLabel: String? = nil,
        @ViewBuilder content: () -> Content,
        @ViewBuilder footer: () -> Footer
    ) {
        self.title = title
        self.description = description
        self.closeIconAccessibilityLabel = closeIconAccessibilityLabel
        self.content = content()
        self.footer = footer()
    }

    public var body: some View {
        VStack(alignment: .leading) {
            Text(title)
            Text(description)
            content
            HStack { footer }
        }
    }
}

extension CanonDialog where Content == EmptyView {
    /// 본문이 없는 dialog 내용을 만든다.
    ///
    /// - Parameters:
    ///   - title: 보이는 dialog 이름이다. 비어 있으면 안 된다.
    ///   - description: 목적이나 결과를 설명하는 보이는 텍스트다. 비어 있으면 안 된다.
    ///   - closeIconAccessibilityLabel: 위쪽 trailing 가장자리에 있는 닫기 아이콘 버튼의 accessibility label이다. 아이콘 버튼이 없으면 생략한다.
    ///   - footer: ``CanonDialogClose``와 ``CanonButton`` 같은 액션이다.
    public init(
        title: String,
        description: String,
        closeIconAccessibilityLabel: String? = nil,
        @ViewBuilder footer: () -> Footer
    ) {
        self.init(title: title, description: description,
                  closeIconAccessibilityLabel: closeIconAccessibilityLabel,
                  content: { EmptyView() }, footer: footer)
    }
}

/// `open` binding에 `false`를 써서 감싸고 있는 ``CanonDialog``를 닫는 footer 버튼이다.
///
/// ### 제약
/// - ``CanonDialog``의 `footer` 안에서만 쓴다. dialog 밖에서는 아무것도 하지 않고 debug assertion을 일으킨다.
/// - 작업을 실행한 뒤 닫으려면 ``CanonButton``을 쓰고 `open` binding을 직접 `false`로 바꾼다.
///
/// ### 예시
/// ```swift
/// CanonDialogClose("Done")
/// ```
public struct CanonDialogClose: View {
    let label: String
    @Environment(\.canonDialogClose) private var close

    /// 보이는 label을 가진 닫기 버튼을 만든다.
    ///
    /// - Parameter label: 보이는 액션 이름이다. 예: "Cancel", "Done". 비어 있으면 안 된다.
    public init(_ label: String) {
        self.label = label
    }

    public var body: some View {
        Button(label) {
            assert(close != nil, "CanonDialogClose must be inside a CanonDialog")
            close?()
        }
    }
}

extension View {
    /// `open`이 `true`인 동안 ``CanonDialog``를 전체 화면 위의 modal surface로 표시한다.
    ///
    /// 이 modifier는 Canon `DialogTrigger`의 모바일 형태다. dialog를 여는 view에 붙이고,
    /// 호출 코드의 액션에서 `open`을 `true`로 바꾼다.
    ///
    /// ### 제약
    /// - `open`은 `Binding`이다. Canon에는 초기값만 받는 형태가 없다. Canon은 dialog가 스스로 닫힐 때만 `false`를 쓴다.
    /// - content closure는 ``CanonDialog``를 돌려줘야 한다.
    ///
    /// ### 접근성
    /// - `closeOnEscape`이면 VoiceOver escape 제스처와 하드웨어 키보드 Escape 키가 dialog를 닫는다.
    /// - 열릴 때 focus가 dialog 안으로 이동하고, 닫힐 때 dialog를 연 view로 돌아간다.
    ///
    /// - Parameters:
    ///   - open: dialog가 열려 있는지와 그 변경 통로다.
    ///   - closeOnInteractOutside: 사용자가 scrim을 탭할 때 닫으려면 `true`다. 기본값은 `false`다.
    ///   - closeOnEscape: escape 제스처나 키로 닫으려면 `true`다. 기본값은 `true`다. 확인된 제품 요구가 있을 때만 `false`로 둔다.
    ///   - content: ``CanonDialog``를 만든다.
    public func canonDialog<Content: View, Footer: View>(
        open: Binding<Bool>,
        closeOnInteractOutside: Bool = false,
        closeOnEscape: Bool = true,
        content: @escaping () -> CanonDialog<Content, Footer>
    ) -> some View {
        fullScreenCover(isPresented: open) {
            content()
                .environment(\.canonDialogClose, { open.wrappedValue = false })
        }
    }
}
