---
id: mobile-components
status: adopted
verified: 2026-11-22
navigation: architecture
navigationOrder: 6
---
# Mobile components

## 맥락

[Mobile foundation](./mobile-foundation.md)은 SwiftUI와 Jetpack Compose의 지원 범위, 최소 버전(iOS 16, minSdk 26), 이름 번역 원칙을 정했지만 컴포넌트별 public interface는 정하지 않았다. [Component Properties](../foundations/properties.md)의 `## Platform translations`에는 React 절만 있다.

이 문서는 `@canon/react`가 제공하는 10개 컴포넌트(Button, IconButton, Checkbox, Dialog, NumberField, RadioGroup, Select, Switch, TextArea, TextField)의 SwiftUI와 Compose public API를 정한다. 사용자가 2026-11-22에 채택했다. 출발점은 React prop이 아니라 공통 계약이다. React 번역의 `default*` 초기값 쌍, form 제출 연결, React Aria 어휘는 옮기지 않는다. 토큰 이름과 테마 전달은 [Mobile tokens](./mobile-tokens.md)가 정하고, 컴포넌트는 토큰을 내부에서만 소비하며 public API에 토큰 이름을 노출하지 않는다.

foundation 결정 7번에 따라 토큰 출력이 확정되기 전에는 컴포넌트를 구현하지 않는다. 그래서 이 문서의 signature는 구현 전 설계이며, 컴포넌트를 구현하는 PR이 구현과 함께 [Component Properties](../foundations/properties.md)의 `## Platform translations` 아래 `### iOS and Android` 절로 옮긴다. 설계를 검증하기 위해 SwiftUI API surface 파일을 iOS 16 simulator SDK로 typecheck했다(`swiftc -typecheck -target arm64-apple-ios16.0-simulator`, 통과). Compose surface는 Kotlin 컴파일러로 Compose ui·foundation·runtime 1.10.4와 Android SDK 36 class 위에서 컴파일했다(통과). Compose compiler plugin은 적용하지 않았으므로 `@Composable` 호출 규칙은 검증하지 않았다.

## 결정

| # | 질문 | 결정 |
| --- | --- | --- |
| 1 | 타입 이름 | 두 플랫폼 모두 `Canon` 접두사를 붙인다(`CanonButton`, `CanonTextField`). SwiftUI `Button`, `Toggle`, `TextField`와 Material3 `Button`, `Checkbox`, `TextField`와 같은 파일에서 함께 쓰므로 module 한정 이름에 기대지 않는다. |
| 2 | init 인자와 modifier | Canon 공통 계약의 property는 SwiftUI에서 init 인자(기본값 포함)로 받는다. 플랫폼이 이미 같은 의미의 modifier를 가진 메커니즘(`disabled` → `.disabled()`, focus → `.focused()`, 텍스트 입력 특성 → `.textContentType()`, `.submitLabel()`, `.onSubmit()`)만 native modifier를 쓴다. `.canonSize(.sm)` 같은 Canon 전용 modifier는 만들지 않는다. |
| 3 | modifier를 만들지 않는 이유 | Canon 전용 modifier는 모든 `View`에서 컴파일되므로 Canon이 아닌 view에 붙여도 조용히 무시된다. Button과 field의 `size` 값 집합이 달라 하나의 environment 값으로 표현할 수 없다. init 인자는 자동 완성에 나타나고 Compose 인자와 1:1로 대응해 두 플랫폼 문서를 같은 표로 유지할 수 있다. SwiftUI `controlSize`는 Canon `size`로 읽지 않는다. |
| 4 | Compose 인자 순서 | Compose component API guidelines를 따른다. 필수 인자(상태와 변경 callback, action, label, 목록) → `modifier: Modifier = Modifier` → `enabled` → `readOnly`(있는 경우) → Canon 선택 인자 → 플랫폼 인자 → trailing `@Composable` slot. 상태는 `MutableState`로 받지 않고 값과 callback으로 hoisting한다. |
| 5 | 공통 타입 번역 | 텍스트 → `String`, rich content → SwiftUI `@ViewBuilder` slot과 Compose `@Composable () -> Unit` slot, icon → SwiftUI `Image`와 Compose `Painter`, action → `() -> Void`와 `() -> Unit`, 선택 key → SwiftUI 제네릭 `Hashable`과 Compose 제네릭 `T : Any`, 미선택 → `nil`/`null`, NumberField 빈 값 → `Double?`. |
| 6 | 텍스트 타입 | 텍스트는 `LocalizedStringKey`가 아니라 `String`으로 받는다. 비어 있는지 debug assertion으로 검사할 수 있고 Compose의 `String`(`stringResource`)과 같은 모양이 된다. 대가로 SwiftUI literal이 자동 지역화되지 않으므로 호출자가 `String(localized:)`로 지역화한다. |
| 7 | rich content의 축소 | field `label`, `description`, `errorMessage`, Button label, SelectItem label은 모바일에서 텍스트로 제한한다. 이 텍스트가 native 접근성 이름과 값이 되고, iOS `Menu`와 Material dropdown은 항목에 텍스트만 안정적으로 표시한다. rich content slot은 Dialog의 body와 footer에만 둔다. |
| 8 | `invalid`와 `errorMessage` | 두 property를 `CanonValidation` 하나로 합친다. `.valid` 또는 `.invalid(errorMessage:)`(Compose `CanonValidation.Invalid(errorMessage)`)이며, 오류 메시지 없는 invalid를 표현할 수 없다. 두 Canon 이름은 타입 안에 그대로 남는다. Canon은 값을 검증하지 않는다. |
| 9 | `disabled` | SwiftUI는 `.disabled()`를 쓰고 Canon view는 `isEnabled` environment를 읽는다. Compose는 `enabled: Boolean = true`다. view가 아닌 항목(`CanonSelectItem`, `CanonRadioOption`)은 SwiftUI에서 `.disabled(_:)` 값 메서드로, Compose에서 `enabled` property로 표현한다. |
| 10 | 지속 상태 | SwiftUI는 `Binding`, Compose는 값과 `on*Change` callback이다. `checked`, `value`, `open`은 Canon 이름을 유지하고 SwiftUI `isOn`, `isPresented`를 쓰지 않는다. 단, SwiftUI에서 선택 key를 담는 RadioGroup·Select binding은 `selection`, TextField·TextArea binding은 `text`를 쓰고 Compose는 둘 다 `value`를 쓴다(결정 24). 초기값만 받는 상태와 controlled/uncontrolled 구분은 없다. |
| 11 | `readOnly` | TextField, TextArea, NumberField에만 `readOnly: Bool = false`를 둔다. 변경 채널(`Binding`, callback)은 계속 필수이고 read-only 동안 쓰지 않는다. callback을 빠뜨리면 조용히 read-only가 되는 overload 방식보다 컴파일 오류가 나는 쪽을 택했다. Checkbox, Switch, RadioGroup, Select는 두 플랫폼 모두 native read-only 선택 동작이 없어 노출하지 않는다(공통 계약의 "안정적인 read-only 동작이 없으면 노출하지 않는다"). |
| 12 | 자식 제한 | RadioGroup과 Select의 자식 제한은 타입으로 막는다. SwiftUI는 `@CanonRadioOptionBuilder`, `@CanonSelectItemBuilder` result builder가 해당 값 타입만 받고, Compose는 `List<CanonRadioOption<T>>`, `List<CanonSelectItem<K>>`를 받는다. Dialog content closure는 `CanonDialog`만 반환할 수 있다. |
| 13 | 런타임 검사 | 타입으로 막을 수 없는 조건(빈 문자열, 중복 key, 비유한 숫자, `rows < 1`)은 debug assertion이다. SwiftUI는 `assert`를 쓰며 `-O` 빌드에서는 평가하지 않는다. Compose는 소비 앱이 debuggable일 때만 예외를 던지고 그 밖에는 경고 log만 남기는 내부 검사 함수를 쓴다. production crash를 만들지 않는다. |
| 14 | focus | Canon focus 인자를 만들지 않는다. SwiftUI는 Canon field에 `.focused(_:equals:)`를, Compose는 `modifier`에 `Modifier.focusRequester`를 붙인다. React의 `autoFocus`, `onFocus`, `onBlur`는 옮기지 않는다. 두 메커니즘이 Canon field의 내부 입력으로 전달되는지는 구현 때 검증한다(재검토 조건 3). |
| 15 | `pending` 알림 | pending 동안 Button은 label과 focus를 유지하고 action만 막는다. `pendingLabel`을 iOS `accessibilityValue`, Android `stateDescription`으로 노출한다. 상태 전환 알림은 iOS에서 Button이 VoiceOver focus를 가진 경우에만(`AccessibilityFocusState`) `UIAccessibility.post(notification: .announcement, ...)`로 보낸다. iOS 17의 `AccessibilityNotification.Announcement`는 쓰지 않는다. Android는 focus된 node의 `stateDescription` 변경 낭독에 맡기고 live region을 쓰지 않는다. |
| 16 | `xs` size | 모바일 Button은 `sm`, `md`, `lg`만 제공한다. `xs`는 데스크톱의 밀도 높은 도구 영역용이고 [Button](../components/button.md)은 작은 크기를 모바일 주 동작에 쓰지 않는다고 정한다. 2026-11-23에 React에 추가된 `xl`의 모바일 제공 여부는 미정이다. 터치 영역 하한 때문에 `xs`는 보이는 크기만 줄어 밀도 이득이 없다. |
| 17 | Dialog 표현 | Dialog는 화면 전체를 덮는 scrim 위의 중앙 modal surface다. Compose는 `androidx.compose.ui.window.Dialog`와 `DialogProperties`로 별도 window에 그린다. iOS 16.0에는 투명 배경 full-screen 표시가 없으므로(`presentationBackground`는 iOS 16.4) 구현은 `UIModalPresentationStyle.overFullScreen` bridge로 띄운다. public API는 `.canonDialog(open:)` modifier다. AlertDialog와 sheet는 별도 후속 컴포넌트다. |
| 18 | Select 표현 | iOS는 Canon field trigger를 label로 쓰는 `Menu`, Android는 Material3 `ExposedDropdownMenuBox`와 편집 불가 anchor다. 목록을 검색해야 하면 Select가 아니라 ComboBox 후보로 다룬다. bottom sheet와 push picker는 쓰지 않는다. |
| 19 | RadioGroup `orientation` | 모바일에는 방향키 탐색이 없으므로 `orientation`은 배치와 보조 기술 읽기 순서를 정한다. `horizontal`은 한 줄에 들어갈 때만 가로이고, 큰 Dynamic Type이나 글꼴 크기에서 넘치면 세로로 바뀐다(iOS `ViewThatFits`, Compose 측정 기반 layout). |
| 20 | `required` | 모바일에는 form 제출이 없지만 `required`는 앱의 입력 흐름에서 같은 의미를 가지므로 유지한다. label의 required 표시와 보조 기술 문구만 바꾸고 검증은 하지 않는다. Switch에는 없다. |
| 21 | 문서 주석 | 모든 public 선언에 DocC(`///`)와 KDoc(`/** */`) 주석을 한국어로 단다. 형식은 이 문서의 주석 규칙 절이 정하고, 정본은 계속 [Component Properties](../foundations/properties.md)다. |
| 22 | 오용 방지의 우선순위 | 오용은 타입 → debug assertion → 문서 주석 순서로 막는다. 문서 주석에는 타입으로 표현할 수 없는 사용 판단(대안 컴포넌트, 쓰지 않는 조건)만 남긴다. 주석은 올바른 사용 확률을 높일 뿐 보장하지 않는다는 근거는 주석 규칙 절의 실험 근거에 있다. |
| 23 | 주석이 닿는 배포 형식 | Swift는 source target으로 배포하고 binary XCFramework만 배포하지 않는다. Android library는 Maven에 `-sources.jar`를 함께 올린다. 2026-11-22에 확인한 결과, library evolution으로 생성한 `.swiftinterface`에는 `///` 주석이 하나도 남지 않았다. binary만 받은 사용자와 AI agent는 주석을 볼 수 없다. |
| 24 | Mobile foundation 결정 3과의 차이 | [Mobile foundation](./mobile-foundation.md) 결정 3은 `checked`, `value`, `open`, `invalid`, `variant`를 Canon 이름으로 유지한다. 이 문서는 세 곳에서 다르다. 첫째, `invalid`와 `errorMessage`를 `validation: CanonValidation`으로 합친다(결정 8). 오류 메시지 없는 invalid를 표현할 수 없게 하고, 두 Canon 이름은 타입 안(`.invalid(errorMessage:)`)에 남긴다. 둘째, SwiftUI RadioGroup과 Select의 binding은 `value`가 아니라 `selection`이다. SwiftUI `Picker`의 관례를 따른다. 셋째, SwiftUI TextField와 TextArea의 binding은 `value`가 아니라 `text`다. SwiftUI `TextField(_:text:)`의 관례를 따른다. Compose는 세 컴포넌트 모두 `value`를 유지하고 `validation`만 같다. 세 차이는 foundation 결정 3의 예외이며, 2026-11-22 이 문서의 채택으로 함께 승인되었다. Mobile foundation 결정 3이 이 결정을 가리킨다. |
| 25 | Button variant의 타입 | [Action style](./action-style.md) 결정의 `variant` 하나를 enum으로 받는다. Button은 SwiftUI `CanonButtonVariant`의 `.primary`, `.secondary`, `.quiet`, `.destructive`와 Compose `CanonButtonVariant`의 `Primary`, `Secondary`, `Quiet`, `Destructive`다. IconButton은 `destructive`가 없는 `CanonIconButtonVariant`를 따로 둔다. 기본값은 둘 다 `secondary`다. `tone` 인자는 만들지 않는다. 아래 Button variant의 타입 절을 본다. |

### 공통 번역 규칙

- 터치 영역은 모든 size에서 iOS 44pt, Android 48dp 이상이다. 보이는 높이는 최소값이며 Dynamic Type과 글꼴 크기 설정에 따라 늘어난다.
- hover, pressed, focus, filled는 public 인자로 만들지 않는다. Compose `interactionSource`도 노출하지 않는다.
- 위치는 `leading`, `trailing`이다. Compose도 `start`, `end`가 아니라 Canon 이름 `leadingIcon`, `trailingIcon`을 쓴다.
- Canon이 소유한 고정 문구(`pendingLabel` 기본값 `Loading`, required 문구, NumberField 증감 버튼 이름)는 React와 같은 영어 기본값을 둔다. 지역화 자원 배포 방식은 미정이다.
- `id`, `className`, `aria-*`, Button의 form `type`, `form`, `name`, 제출용 `value`, `autoFocus`, `onFocus`, `onBlur`, native input allowlist(`pattern`, `minLength`, `maxLength`, `inputMode`)는 모바일에 없다. 접근 가능한 이름은 native `accessibilityLabel`/`contentDescription`으로 덮어쓸 수 있지만 보이는 label이 있으면 덮어쓰지 않는다.

### Button variant의 타입

[Action style](./action-style.md) 결정과 [Component Properties](../foundations/properties.md)의 공통 계약은 Button `variant`를 `primary`, `secondary`, `quiet`, `destructive`로, IconButton `variant`를 `destructive`를 뺀 세 값으로 정한다. 기본값은 둘 다 `secondary`다. 모바일도 이 값을 그대로 번역한다.

- SwiftUI는 `enum CanonButtonVariant: Hashable, Sendable`의 case `.primary`, `.secondary`, `.quiet`, `.destructive`다. case 이름은 Swift API Design Guidelines대로 lowerCamelCase다.
- Compose는 `enum class CanonButtonVariant`의 `Primary`, `Secondary`, `Quiet`, `Destructive`다. enum 값은 Compose API guidelines대로 PascalCase다.
- IconButton은 SwiftUI `enum CanonIconButtonVariant: Hashable, Sendable`의 `.primary`, `.secondary`, `.quiet`와 Compose `enum class CanonIconButtonVariant`의 `Primary`, `Secondary`, `Quiet`다. 아이콘만 있는 위험 동작을 타입에서 만들 수 없게 Button 타입과 나눈다. React IconButton 타입이 `destructive`를 받지 않는 것과 같다.
- 기본값은 Button과 IconButton 모두 `secondary`이고 React와 같다.
- `tone` 인자는 만들지 않는다.

### 구현 범위와 선행 조건

- **선행 조건:** 컴포넌트는 [Mobile tokens](./mobile-tokens.md) 결정 7, 9, 10의 `CanonTheme` 진입점(SwiftUI environment와 `.canonTheme(tint:brand:shape:)`, Compose composition local과 `CanonTheme(darkTheme, tint, brand, shape)`)으로 토큰을 읽는다. 진입점과 Pretendard 등록은 첫 컴포넌트보다 먼저 `CanonTokens`(`Sources/CanonTokens/`, `android/canon-tokens/src/main/`)에 구현했다([Mobile tokens](./mobile-tokens.md)의 결과와 제약).
- **모듈:** 컴포넌트는 `Package.swift`의 `CanonUI` target과 `android/`의 `:canon-ui` 모듈에 둔다. Kotlin package는 `canon.ui`다([Mobile tokens](./mobile-tokens.md) 결정 16). API surface 파일의 package도 이 이름이다.
- **첫 구현 순서(2026-11-22 사용자 결정):** CanonTheme 진입점 PR → Button, IconButton → Checkbox, Switch → TextField 순이다. Button 계열은 `variant`와 `pending` 접근성을, Checkbox와 Switch는 선택 상태 접근성을, TextField는 `CanonValidation`과 focus 전달(재검토 조건 3)을 검증한다. RadioGroup, Select, TextArea, NumberField, Dialog의 순서는 정하지 않았다.
- **AlertDialog:** 이 문서의 범위 밖이다(2026-11-22 사용자 결정). 공통 계약은 [AlertDialog](./alert-dialog.md) 제안이 다루고, 그 제안이 채택되면 모바일 signature를 이 문서나 후속 문서에 더한다. Dialog의 모바일 표현(결정 17)은 AlertDialog와 겹치지 않도록 그 제안의 경계를 따른다.

## 컴포넌트별 번역

각 표의 왼쪽 열은 공통 계약의 property, 가운데와 오른쪽은 플랫폼 번역이다. 전체 signature와 문서 주석은 API surface 파일 [CanonUI.swift](./mobile-components/CanonUI.swift)와 [CanonUI.kt](./mobile-components/CanonUI.kt)가 기준이다. 구현하는 PR이 저장소의 Swift Package와 Android library로 옮긴다. 두 파일의 본문은 typecheck를 위한 placeholder이며 실제 구현이 아니다. CI는 두 파일을 컴파일하지 않는다.

### Button

| 공통 계약 | SwiftUI | Compose |
| --- | --- | --- |
| `children` | `_ label: String` | `label: String` |
| `onPress` | trailing `action` closure | `onClick` |
| `variant` | `CanonButtonVariant`, 기본 `.secondary` | `CanonButtonVariant`, 기본 `Secondary` |
| `size` | `CanonButtonSize` `.sm/.md/.lg`, 기본 `.lg` | `CanonButtonSize` `Sm/Md/Lg`, 기본 `Lg` |
| `leadingIcon`, `trailingIcon` | `Image?` | `Painter?` |
| `disabled` | `.disabled()` | `enabled` |
| `pending`, `pendingLabel` | `Bool`, `String = "Loading"` | 같음 |

```swift
CanonButton(_ label: String, variant: CanonButtonVariant = .secondary, size: CanonButtonSize = .lg,
            leadingIcon: Image? = nil, trailingIcon: Image? = nil,
            pending: Bool = false, pendingLabel: String = "Loading", action: @escaping () -> Void)
```

```kotlin
@Composable fun CanonButton(onClick: () -> Unit, label: String, modifier: Modifier = Modifier,
    enabled: Boolean = true, variant: CanonButtonVariant = CanonButtonVariant.Secondary,
    size: CanonButtonSize = CanonButtonSize.Lg, leadingIcon: Painter? = null,
    trailingIcon: Painter? = null, pending: Boolean = false, pendingLabel: String = "Loading")
```

- 의도적으로 없는 것: rich children, `xs`, `xl`(미정), `type`·`form`·`name`·`value`, `className`, `id`, `autoFocus`, `aria-*`. 링크 이동은 Button이 아니라 navigation API가 맡는다.
- debug assertion: `pending`일 때 `pendingLabel`이 비어 있으면 실패한다.

### IconButton

| 공통 계약 | SwiftUI | Compose |
| --- | --- | --- |
| `icon` | `_ icon: Image`, 필수 | `icon: Painter`, 필수 |
| 접근 가능한 이름 | `accessibilityLabel: String`, 필수 init 인자 | `contentDescription: String`, non-null 필수 |
| `variant` | `CanonIconButtonVariant` `.primary/.secondary/.quiet`, 기본 `.secondary` | `CanonIconButtonVariant` `Primary/Secondary/Quiet`, 기본 `Secondary` |
| `shape` | `CanonIconButtonShape` `.square/.round`, 기본 `.square` | `Square/Round`, 기본 `Square` |
| `size`, `disabled`, `pending`, `pendingLabel`, `onPress` | Button과 같다 | Button과 같다 |

```swift
CanonIconButton(_ icon: Image, accessibilityLabel: String, variant: CanonIconButtonVariant = .secondary,
                shape: CanonIconButtonShape = .square, size: CanonButtonSize = .lg,
                pending: Bool = false, pendingLabel: String = "Loading", action: @escaping () -> Void)
```

```kotlin
@Composable fun CanonIconButton(onClick: () -> Unit, icon: Painter, contentDescription: String,
    modifier: Modifier = Modifier, enabled: Boolean = true, variant: CanonIconButtonVariant = CanonIconButtonVariant.Secondary,
    shape: CanonIconButtonShape = CanonIconButtonShape.Square, size: CanonButtonSize = CanonButtonSize.Lg,
    pending: Boolean = false, pendingLabel: String = "Loading")
```

- 이름 없는 IconButton은 init과 함수 signature에서 만들 수 없다. 빈 문자열과 공백만 있는 이름은 debug assertion이다.
- 의도적으로 없는 것: 보이는 label, `leadingIcon`, `trailingIcon`, nullable 이름, `destructive`.

### Checkbox

| 공통 계약 | SwiftUI | Compose |
| --- | --- | --- |
| `children` | `_ label: String` | `label: String` |
| `checked`, `onCheckedChange` | `checked: Binding<Bool>` | `checked: Boolean`, `onCheckedChange: (Boolean) -> Unit` |
| `indeterminate` | `Bool = false` | 같음 |
| `description` | `String?` | `String?` |
| `required` | `Bool = false` | 같음 |
| `invalid`, `errorMessage` | `validation: CanonValidation = .valid` | `validation: CanonValidation = CanonValidation.Valid` |
| `disabled` | `.disabled()` | `enabled` |
| `readOnly` | 없음 | 없음 |

```swift
CanonCheckbox(_ label: String, checked: Binding<Bool>, indeterminate: Bool = false,
              description: String? = nil, required: Bool = false, validation: CanonValidation = .valid)
```

```kotlin
@Composable fun CanonCheckbox(checked: Boolean, onCheckedChange: (Boolean) -> Unit, label: String,
    modifier: Modifier = Modifier, enabled: Boolean = true, indeterminate: Boolean = false,
    description: String? = null, required: Boolean = false, validation: CanonValidation = CanonValidation.Valid)
```

- 탭은 `!checked`를 쓴다. `indeterminate` 해제와 하위 항목 갱신은 호출자가 한다. 세 번째 값 타입(`ToggleableState`)을 public으로 받지 않는다.
- 접근성: iOS는 [Mobile foundation](./mobile-foundation.md)대로 button trait과 `accessibilityValue`(checked, unchecked, mixed)이고, Compose는 `triStateToggleable(role = Role.Checkbox)`다.
- 의도적으로 없는 것: `readOnly`, `name`·`value`·`form`, `defaultChecked`.

### Switch

| 공통 계약 | SwiftUI | Compose |
| --- | --- | --- |
| `children` | `_ label: String` | `label: String` |
| `checked`, `onCheckedChange` | `checked: Binding<Bool>` | `checked`, `onCheckedChange` |
| `description` | `String?` | `String?` |
| `disabled` | `.disabled()` | `enabled` |

```swift
CanonSwitch(_ label: String, checked: Binding<Bool>, description: String? = nil)
```

```kotlin
@Composable fun CanonSwitch(checked: Boolean, onCheckedChange: (Boolean) -> Unit, label: String,
    modifier: Modifier = Modifier, enabled: Boolean = true, description: String? = null)
```

- 의도적으로 없는 것: `required`, `validation`, `readOnly`. React의 `required`·`invalid`·`errorMessage` 미지원과 같고 `readOnly`는 결정 11에 따라 없다.

### RadioGroup과 RadioOption

| 공통 계약 | SwiftUI | Compose |
| --- | --- | --- |
| `label` | `_ label: String` | `label: String` |
| `value`, `onValueChange` | `selection: Binding<Value?>`, Canon은 `nil`을 쓰지 않는다 | `value: T?`, `onValueChange: (T) -> Unit` |
| `children` | `@CanonRadioOptionBuilder<Value> options` | `options: List<CanonRadioOption<T>>` |
| `orientation` | `CanonRadioGroupOrientation`, 기본 `.vertical` | 기본 `Vertical` |
| `description`, `required`, `invalid`·`errorMessage` | `String?`, `Bool`, `CanonValidation` | 같음 |
| `disabled` | group `.disabled()` | group `enabled` |
| RadioOption `value` | `CanonRadioOption(_ label:, value: Value, description:)` | `CanonRadioOption(label, value, description, enabled)` |
| RadioOption `disabled` | `.disabled(_:)` 값 메서드 | `enabled = false` |

```swift
CanonRadioGroup<Value: Hashable>(_ label: String, selection: Binding<Value?>,
    orientation: CanonRadioGroupOrientation = .vertical, description: String? = nil,
    required: Bool = false, validation: CanonValidation = .valid,
    @CanonRadioOptionBuilder<Value> options: () -> [CanonRadioOption<Value>])
```

```kotlin
@Composable fun <T : Any> CanonRadioGroup(value: T?, onValueChange: (T) -> Unit, label: String,
    options: List<CanonRadioOption<T>>, modifier: Modifier = Modifier, enabled: Boolean = true,
    orientation: CanonRadioGroupOrientation = CanonRadioGroupOrientation.Vertical,
    description: String? = null, required: Boolean = false, validation: CanonValidation = CanonValidation.Valid)
```

- 선택 key는 `String`이 아니라 제네릭이다. enum이나 `String`처럼 저장 가능한 값을 쓴다. 비어 있지 않은 문자열 검사는 key가 `String`일 때만 의미가 있어 두지 않는다.
- debug assertion: option 0개, value 중복.
- 접근성: Compose는 `Modifier.selectableGroup()`과 option마다 `selectable(role = Role.RadioButton)`, iOS는 group label을 가진 accessibility container와 selected trait이다.
- 의도적으로 없는 것: `readOnly`, `name`·`form`, `defaultValue`, option의 rich label.

### Select와 SelectItem

| 공통 계약 | SwiftUI | Compose |
| --- | --- | --- |
| `label`, `placeholder`, `description` | `String`, `String?`, `String?` | 같음 |
| `value`, `onValueChange` | `selection: Binding<ID?>`, Canon은 id만 쓴다 | `value: K?`, `onValueChange: (K) -> Unit` |
| `children` | `@CanonSelectItemBuilder<ID> items` | `items: List<CanonSelectItem<K>>` |
| SelectItem `id` | `CanonSelectItem(_ label: String, id: ID)` | `CanonSelectItem(label, id, enabled)` |
| SelectItem `disabled` | `.disabled(_:)` 값 메서드 | `enabled = false` |
| `size` | `CanonFieldSize`, 기본 `.md` | 기본 `Md` |
| `required`, `invalid`·`errorMessage`, `disabled` | `Bool`, `CanonValidation`, `.disabled()` | `Boolean`, `CanonValidation`, `enabled` |

```swift
CanonSelect<ID: Hashable>(_ label: String, selection: Binding<ID?>, placeholder: String? = nil,
    description: String? = nil, size: CanonFieldSize = .md, required: Bool = false,
    validation: CanonValidation = .valid, @CanonSelectItemBuilder<ID> items: () -> [CanonSelectItem<ID>])
```

```kotlin
@Composable fun <K : Any> CanonSelect(value: K?, onValueChange: (K) -> Unit, label: String,
    items: List<CanonSelectItem<K>>, modifier: Modifier = Modifier, enabled: Boolean = true,
    placeholder: String? = null, description: String? = null, size: CanonFieldSize = CanonFieldSize.Md,
    required: Boolean = false, validation: CanonValidation = CanonValidation.Valid)
```

- 사용자는 선택을 지울 수 없으므로 Compose callback은 `null`을 받지 않는다. React `onValueChange`의 `string | null` 중 `null`은 초기 미선택 상태에서만 생긴다.
- SelectItem label은 텍스트뿐이므로 `textValue`가 필요 없다.
- debug assertion: id 중복.
- 의도적으로 없는 것: `readOnly`(React와 같음), `textValue`, rich item, `name`·`form`, `autoFocus`·`onFocus`·`onBlur`, 여러 항목 선택.

### TextField

| 공통 계약 | SwiftUI | Compose |
| --- | --- | --- |
| `label`, `placeholder`, `description` | `String`, `String?`, `String?` | 같음 |
| `value`, `onValueChange` | `text: Binding<String>` | `value: String`, `onValueChange: (String) -> Unit` |
| (React 번역 차용) `type` | `type: CanonTextFieldType`, `.text/.search/.email/.password/.url/.tel` | `CanonTextFieldType`, `Text/Search/Email/Password/Url/Tel` |
| `size`, `required`, `invalid`·`errorMessage` | `CanonFieldSize`, `Bool`, `CanonValidation` | 같음 |
| `readOnly` | `readOnly: Bool = false` | `readOnly: Boolean = false` |
| `disabled` | `.disabled()` | `enabled` |
| React `autoComplete` | native `.textContentType()` | 미정 |

`type`은 공통 계약이 아니라 [Component Properties](../foundations/properties.md)의 React 번역 「Native form, focus, and extra props」 표에 있는 prop이다. 모바일도 keyboard 종류, 자동 수정, secure entry를 고를 입력 종류가 필요하고 React의 값 집합이 두 플랫폼 keyboard 유형에 그대로 대응하므로 이름과 값 집합을 빌린다.

```swift
CanonTextField(_ label: String, text: Binding<String>, type: CanonTextFieldType = .text,
    placeholder: String? = nil, description: String? = nil, size: CanonFieldSize = .md,
    required: Bool = false, readOnly: Bool = false, validation: CanonValidation = .valid)
```

```kotlin
@Composable fun CanonTextField(value: String, onValueChange: (String) -> Unit, label: String,
    modifier: Modifier = Modifier, enabled: Boolean = true, readOnly: Boolean = false,
    type: CanonTextFieldType = CanonTextFieldType.Text, placeholder: String? = null,
    description: String? = null, size: CanonFieldSize = CanonFieldSize.Md, required: Boolean = false,
    validation: CanonValidation = CanonValidation.Valid,
    keyboardOptions: KeyboardOptions = KeyboardOptions.Default, keyboardActions: KeyboardActions = KeyboardActions.Default)
```

- `type`은 keyboard, 자동 수정, secure entry를 정한다. Compose는 `keyboardOptions.keyboardType`이 `KeyboardType.Unspecified`일 때만 `type`으로 채운다.
- SwiftUI는 keyboard와 IME 특성을 native modifier(`.submitLabel`, `.onSubmit`, `.textInputAutocapitalization`)로 받고, Compose는 Material과 같은 `keyboardOptions`, `keyboardActions`로 받는다. 각 플랫폼 관례가 다르므로 맞추지 않는다. SwiftUI modifier가 Canon field 내부 입력에 전달되는지는 아직 확인하지 않았다(이 문서의 미정 절, focus는 재검토 조건 3).
- SwiftUI read-only는 SwiftUI `TextField`에 편집 불가 모드가 없어 field 모양 안에 `textSelection(.enabled)` 텍스트로 그린다. Compose는 native `readOnly`를 쓴다.
- 의도적으로 없는 것: `pattern`, `minLength`, `maxLength`, `inputMode`, prefix·suffix, clear button, password reveal, `name`·`form`. 길이 제한은 호출자가 binding이나 callback에서 처리한다.

### TextArea

| 공통 계약 | SwiftUI | Compose |
| --- | --- | --- |
| `rows` | `rows: Int = 4` | `rows: Int = 4` |
| `value`, `onValueChange` | `text: Binding<String>` | `value`, `onValueChange` |
| 나머지 | TextField와 같고 `type`이 없다 | TextField와 같고 `type`, `keyboardOptions`, `keyboardActions`가 없다 |

```swift
CanonTextArea(_ label: String, text: Binding<String>, rows: Int = 4, placeholder: String? = nil,
    description: String? = nil, size: CanonFieldSize = .md, required: Bool = false,
    readOnly: Bool = false, validation: CanonValidation = .valid)
```

```kotlin
@Composable fun CanonTextArea(value: String, onValueChange: (String) -> Unit, label: String,
    modifier: Modifier = Modifier, enabled: Boolean = true, readOnly: Boolean = false, rows: Int = 4,
    placeholder: String? = null, description: String? = null, size: CanonFieldSize = CanonFieldSize.Md,
    required: Boolean = false, validation: CanonValidation = CanonValidation.Valid)
```

- `rows`는 처음 보이는 줄 수이며 입력 줄 수를 제한하지 않는다. iOS는 `TextField(_:text:axis: .vertical)`과 `lineLimit(rows, reservesSpace: true)`, Compose는 `TextFieldState` overload의 `lineLimits = TextFieldLineLimits.MultiLine(minHeightInLines = rows)`로 구현한다. `minLines` 인자는 deprecated되고 있는 `String` overload에만 있으므로 쓰지 않는다(이 문서의 결과와 제약 절).
- debug assertion: `rows < 1`.
- 의도적으로 없는 것: 최대 줄 수, 자동 높이 옵션, 글자 수 표시, rich text.

### NumberField

| 공통 계약 | SwiftUI | Compose |
| --- | --- | --- |
| `value`, `onValueChange` | `value: Binding<Double?>` | `value: Double?`, `onValueChange: (Double?) -> Unit` |
| `minValue`, `maxValue`, `step` | `Double?` | `Double?` |
| `formatOptions` | `format: Format`, `ParseableFormatStyle`(입력 `Double`, 출력 `String`), 기본 `.number` | `format: CanonNumberFormat`, `Decimal/Percent/Currency`, 기본 `Decimal()` |
| `size`, `required`, `invalid`·`errorMessage`, `readOnly`, `disabled` | TextField와 같다 | TextField와 같다 |

```swift
CanonNumberField<Format: ParseableFormatStyle>(_ label: String, value: Binding<Double?>,
    minValue: Double? = nil, maxValue: Double? = nil, step: Double? = nil, format: Format,
    description: String? = nil, size: CanonFieldSize = .md, required: Bool = false,
    readOnly: Bool = false, validation: CanonValidation = .valid)
    where Format.FormatInput == Double, Format.FormatOutput == String
```

```kotlin
@Composable fun CanonNumberField(value: Double?, onValueChange: (Double?) -> Unit, label: String,
    modifier: Modifier = Modifier, enabled: Boolean = true, readOnly: Boolean = false,
    minValue: Double? = null, maxValue: Double? = null, step: Double? = null,
    format: CanonNumberFormat = CanonNumberFormat.Decimal(), description: String? = null,
    size: CanonFieldSize = CanonFieldSize.Md, required: Boolean = false,
    validation: CanonValidation = CanonValidation.Valid)
```

- 빈 값은 `nil`/`null`이며 `0`이 아니다. 편집이 끝나면 범위로 clamp하고 `step`에 snap한다(React와 같다).
- 기본값: `step`을 생략하면 증감 단위는 1이고 snap하지 않는다. React Aria NumberField의 생략 동작과 같다.
- 기본값: Compose `CanonNumberFormat.Decimal`은 소수 자릿수 최소 0, 최대 3이고 `Percent`는 최대 0이다. `Intl.NumberFormat`의 decimal과 percent 기본값과 같다.
- SwiftUI는 `TextField(_:value:format:)`와 같은 native `FormatStyle`을 쓴다. Compose에는 `Intl.NumberFormatOptions`나 `FormatStyle`에 해당하는 표준 값 타입이 없어 Canon이 작은 sealed type을 두고 `android.icu.text.NumberFormat`(minSdk 26에서 사용 가능)으로 현재 locale에 맞춰 표시한다.
- 접근성: iOS는 `accessibilityAdjustableAction`으로 VoiceOver 위·아래 swipe가 `step`만큼 바꾼다. 증감 버튼의 이름은 Canon 고정 문구다.
- debug assertion: 비유한 값·경계·`step`, `step <= 0`, `minValue > maxValue`.
- 의도적으로 없는 것: 정수 전용 타입, `name`·`form`, 문자열 단위 suffix.

### Dialog와 anatomy

| 공통 계약 | SwiftUI | Compose |
| --- | --- | --- |
| `DialogTrigger`, `open`, `onOpenChange` | `.canonDialog(open: Binding<Bool>, ...)` modifier. trigger는 호출자의 view | `CanonDialog(open: Boolean, onOpenChange: (Boolean) -> Unit, ...)`. Canon은 `false`만 전달한다 |
| `Dialog` | content closure가 `CanonDialog<Content, Footer>`만 반환한다 | `CanonDialog` 함수 하나 |
| `DialogTitle`, `DialogDescription` | `title: String`, `description: String`, 필수 | 같음 |
| `DialogBody` | `@ViewBuilder content`(생략 가능한 init 있음) | `body: (@Composable () -> Unit)? = null` |
| `DialogFooter` | `@ViewBuilder footer` | trailing `footer: @Composable CanonDialogScope.() -> Unit` |
| `DialogClose`(children) | `CanonDialogClose(_ label: String)` | `CanonDialogScope.CanonDialogClose(label)` |
| `DialogClose`(icon, `aria-label`) | `closeIconAccessibilityLabel: String?` | `closeIconContentDescription: String?` |
| (React 번역 차용) `closeOnInteractOutside` | `Bool = false` | `Boolean = false`, `DialogProperties.dismissOnClickOutside` |
| (React 번역 차용) `closeOnEscape` | `closeOnEscape: Bool = true`. VoiceOver escape gesture와 hardware Escape | `closeOnBackPress: Boolean = true`, `DialogProperties.dismissOnBackPress` |

```swift
extension View {
    func canonDialog<Content: View, Footer: View>(open: Binding<Bool>, closeOnInteractOutside: Bool = false,
        closeOnEscape: Bool = true, content: @escaping () -> CanonDialog<Content, Footer>) -> some View
}
CanonDialog(title: String, description: String, closeIconAccessibilityLabel: String? = nil,
            @ViewBuilder content: () -> Content, @ViewBuilder footer: () -> Footer)
```

```kotlin
@Composable fun CanonDialog(open: Boolean, onOpenChange: (Boolean) -> Unit, title: String, description: String,
    modifier: Modifier = Modifier, closeOnInteractOutside: Boolean = false, closeOnBackPress: Boolean = true,
    closeIconContentDescription: String? = null, body: (@Composable () -> Unit)? = null,
    footer: @Composable CanonDialogScope.() -> Unit)
```

- `closeOnInteractOutside`와 `closeOnEscape`는 공통 계약이 아니라 [Component Properties](../foundations/properties.md)의 React 번역 「Native form, focus, and extra props」 표에 있는 prop이다. 모바일도 scrim 탭과 닫기 동작으로 닫을지를 같은 기본값으로 골라야 하므로 이름과 기본값을 빌린다.
- 계약: 열리면 보조 기술 focus가 dialog 안으로 옮겨지고, 닫히면 dialog를 연 view로 돌아간다. React Dialog(`packages/react/src/Dialog.tsx`)의 focus 유지와 focus return과 같은 동작이다.
- 공통 계약은 닫는 방식을 플랫폼 번역에 맡긴다. iOS의 Escape 의미는 `AccessibilityActionKind.escape`(modal을 닫는 접근성 동작)가 이어받아 Canon 이름 `closeOnEscape`를 유지하고, Android는 system back이 대응하므로 플랫폼 메커니즘 이름 `closeOnBackPress`를 쓴다.
- Compose의 `CanonDialogClose`는 `CanonDialogScope` 확장이고 `CanonDialogScope`는 `sealed interface`라 호출자가 구현할 수 없으므로 footer 밖에서 호출할 수 없다. SwiftUI는 environment로 닫기 동작을 전달하므로 dialog 밖의 `CanonDialogClose`는 debug assertion이다.
- 의도적으로 없는 것: 별도 `DialogTrigger` 타입, `defaultOpen`, 호출자가 정하는 크기와 위치, detent와 drag dismiss(sheet 후보), Material3 `AlertDialog` 사용.

## 주석 규칙

`docs/foundations/properties.md`가 Canon property 의미의 정본이다. 네이티브 문서 주석은 그 정본을 각 플랫폼 독자에게 옮긴 번역본이며, 정본에 없는 규칙을 새로 만들지 않고 정본과 충돌하지 않는다. 주석과 정본이 다르면 주석을 고친다.

주석은 사람과 AI coding agent가 모두 읽는다. 그래서 사용 판단에 필요한 정보를 모두 `///`(DocC)와 `/** */`(KDoc)에 두고, `//` 줄 주석이나 인자 이름에 지침을 숨기지 않는다. 문장은 한국어 평서문으로 짧고 사실만 쓴다.

| 위치 | 필수 구성 |
| --- | --- |
| 컴포넌트 타입(SwiftUI struct, Compose 함수) | 요약 한 문장 → `### 언제 쓰나` → `### 쓰지 않는 경우`(상황: 대신 쓸 컴포넌트 링크) → `### 제약` → `### 접근성` → `### 예시`(최소 코드) |
| initializer와 Compose 인자 | SwiftUI `- Parameters:` 목록, Kotlin `@param`. 인자마다 의미, 기본값, 필수 조건 한 줄 |
| 보조 타입(enum, item, builder) | 요약 한 문장, case마다 한 줄. 필요한 경우만 `### 제약` |

- 태그 키워드(`- Parameters:`, `- Parameter`, `@param`, `@property`, `@see`)는 DocC와 Dokka가 인식해야 하므로 영어로 두고, 설명 문장만 한국어로 쓴다.
- 링크: DocC는 이중 backtick 심볼 링크, KDoc은 `[CanonSelect]`로 실제 심볼에 연결한다. Canon에 아직 없는 대안(Link, ComboBox, Slider, AlertDialog, sheet)은 "Canon에는 아직 없다"처럼 존재하지 않음을 밝힌다.
- `### 제약`에는 타입이 막지 못해 debug assertion으로 남긴 조건에 `(debug assertion)` 또는 `(debug check)`를 붙인다. 플랫폼 번역 결과(`disabled` → `.disabled()`, `enabled`)를 여기서 밝힌다.
- 수치(44pt, 48dp, `rows` 기본 4, `pendingLabel` 기본 "Loading")와 금지 규칙은 `docs/foundations/properties.md`, 컴포넌트 문서, 이 문서에 있는 값만 쓴다.
- 토큰 이름, React prop 이름(`aria-label`, `defaultValue`), 내부 구현(`overFullScreen`, `ExposedDropdownMenuBox`)은 주석에 쓰지 않는다.

예시(SwiftUI, Compose는 같은 section 제목을 KDoc에 쓴다):

```swift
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
    /// 아이콘만 있는 버튼을 만든다.
    ///
    /// - Parameters:
    ///   - icon: 장식 아이콘이다. 크기와 색은 Canon이 정한다.
    ///   - accessibilityLabel: 보조 기술이 읽는 액션 이름이다. 필수이며 비어 있으면 안 된다.
    ///   - variant: 액션의 강조다. 기본값은 ``CanonIconButtonVariant/secondary``다.
    ///   ...
    public init(_ icon: Image, accessibilityLabel: String, /* ... */ action: @escaping () -> Void)
}
```

### 실험 근거

2026-11-22에 이 규칙으로 쓴 `CanonUI.swift`를 대상으로 소규모 실측을 했다. 같은 8개 제품 화면 과제를 다섯 조건으로 나눠 AI coding agent에게 구현시켰다. 조건별로 Claude Sonnet과 Haiku를 각각 2회 돌려 모두 20회다. 다섯 조건은 다음과 같다.

- **A:** 주석 없음, 실험용 placeholder 본문 포함
- **A':** 본문과 주석이 없는 `.swiftinterface`만
- **B:** 코드 안 주석
- **C1:** 주석 없는 코드와 읽으라고 지시한 별도 가이드
- **C2:** 주석 없는 코드와 폴더에만 둔 별도 가이드

결과는 iOS 16 simulator SDK `swiftc` typecheck와 단언으로 채점했다. 단언은 실행 전에 41개(v1)로 정했고, 결과를 본 뒤 39개(v2)로 고쳤다. A'는 v1 이후에 추가한 조건이라 v2로만 채점했다. 실패 단언을 원인별로 나누면 다음과 같다.

| 조건 | v1 놓친 단언 | v1 채점기 결함 | v1 오탐(문구를 상수로 전달) | 선호 항목(`description` 대신 `Text`) | 실제 오용 | v2 놓친 단언 | v2 전부 통과 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A | 9/164 | 3 | 2 | 2 | 2 | 2/156 | 2/4 |
| A' | 채점 안 함 | - | - | 0 | 1 | 1/156 | 3/4 |
| B | 7/164 | 3 | 2 | 2 | 0 | 0/156 | 4/4 |
| C1 | 4/164 | 3 | 0 | 1 | 0 | 0/156 | 4/4 |
| C2 | 2/164 | 2 | 0 | 0 | 0 | 0/156 | 4/4 |

- **v1 채점기 결함:** optional 선택값 단언이 `@State`만 찾아서, 모델 struct나 `ObservableObject`에 둔 정답을 놓쳤다. 이 값은 `Binding<Value?>` 타입이 강제하므로 v2에서 뺐다.
- **실제 오용:** A의 2건은 `pending`과 별도로 `ProgressView`를 중복으로 붙인 것이다. A'의 1건은 Checkbox `required: true`를 빠뜨린 것이다.
- **타입이 강제한 규칙:** 20회 모두에서 지켜졌다. 오류 메시지 없는 invalid, 이름 없는 IconButton, `nil` 빈 값, optional 선택값, 선택지 builder가 그 예다.
- **관찰 사례(n=2, 효과의 증거가 아니다):**
  - A의 Haiku 2회는 모두 placeholder 본문을 읽고 `pending`이 진행 표시를 그리지 않는다고 판단해 `ProgressView`를 따로 붙였다.
  - 같은 본문을 받은 B의 Haiku 2회는 주석을 따라 중복을 만들지 않았다.
  - 본문이 없는 A'의 Haiku 2회도 중복을 만들지 않았다.
  - 따라서 오용의 원인은 주석 부재보다 실제 동작과 다른 본문이었을 가능성이 크다. 주석은 그 본문보다 우선해 읽혔다.
- **검출 한계:** 표본이 작고 대부분 조건이 만점에 가까워, 주석과 별도 가이드의 효과 차이는 검출할 수 없었다. v1 원점수의 A > B > C1 > C2 순서도 대부분 채점기 결함과 오탐에서 나온 것이라 효과로 읽지 않는다. 작은 폴더라서 C2에서도 4회 모두 가이드를 찾아 읽었다. 큰 저장소에서도 별도 가이드가 발견된다는 근거로 쓰지 않는다.
- **비용:** 주석이나 가이드가 있는 조건(B, C1, C2)은 A와 A' 평균보다 실행당 subagent 토큰을 Sonnet에서 16~17%, Haiku에서 12~17% 더 썼다.

이 결과와 외부 연구에 따라 다음을 주석 규칙에 더한다.

- 주석에 쓴 동작은 구현이 지켜야 한다. 주석과 구현이 다르면 agent가 어느 쪽을 따를지 보장할 수 없다.
- "always", "best" 같은 단정·홍보 문구를 쓰지 않고 "~할 때 쓴다"처럼 조건으로 쓴다. 도구 설명 연구에서 단정 문구가 선택 빈도를 크게 왜곡했다.
- `### 예시`는 대표 사용 하나만 두고, 구현 테스트나 preview로 컴파일되는 코드에서 가져온다. 하지 말아야 할 사용은 코드 예시가 아니라 `### 쓰지 않는 경우` 문장으로 쓴다.
- 주석은 agent 행동(파일 수정, 명령 실행)을 지시하지 않는다.

실험 자료는 [mobile-components/experiment](./mobile-components/experiment)에 있다.

- 과제: `tasks.txt`
- 실험 당시의 API surface: `CanonUI-at-experiment.swift`. 이후 리뷰로 바뀐 [CanonUI.swift](./mobile-components/CanonUI.swift)와 다를 수 있다.
- 주석 언어: 2026-11-22 실험은 영어 주석으로 측정했고, 한국어 주석으로 바뀐 뒤의 효과는 아직 측정하지 않았다. 실험 당시 파일은 `CanonUI-at-experiment.swift`로 보존한다.
- 조건 생성: `tools/conditions.py`(A, B, C). A'는 그 결과인 A 소스를 `swiftc -emit-module -enable-library-evolution -emit-module-interface-path`로 빌드한 `.swiftinterface`와 `.swiftmodule`이다.
- 채점기: `tools/grade.py`(v2)와 `tools/grade_v1.py`
- 참조 해답: `reference-Screens.swift`
- 20개 실행 결과: `runs/*.swift`
- 채점 결과와 실행별 토큰: `results/*.json`

v1에서 v2로 바꾼 것은 세 가지다.

1. optional 선택값 단언을 뺐다.
2. 오류 문구 단언을 `.invalid(errorMessage:)`와 문구 literal을 따로 확인하는 방식으로 넓혔다.
3. NumberField `description` 사용을 선호 항목으로 분리했다.

`tools/grade.py <실행 디렉터리들의 상위 폴더> <API surface> <결과 json>`은 하위 디렉터리마다 `Screens.swift`를 찾는다. 따라서 `runs/*.swift`를 `<실행 이름>/Screens.swift`로 옮기고, API surface로 `CanonUI-at-experiment.swift`를 넘겨서 실행한다. 채택 전에 과제를 30개 이상으로 늘리고, 실제 구현 본문, 틀린 주석 조건, 다른 공급사 모델을 더해 다시 측정한다.

### drift 검사 제안

구현과 함께 다음 검사를 `pnpm test:docs`에 추가하는 것을 제안한다. 이 문서에서는 구현하지 않는다.

1. Swift는 `swift-symbolgraph-extract`의 symbol graph JSON, Kotlin은 Dokka JSON 출력이나 Kotlin PSI로 public 선언, 인자 이름, 문서 주석을 추출한다.
2. 컴포넌트마다 인자 이름을 `docs/foundations/properties.md` `### iOS and Android` 절의 컴포넌트별 표(구현과 함께 이 문서에서 옮긴다)와 대조한다. React의 `validatePropertyCoverage`와 같은 방식이다.
3. 컴포넌트 타입 주석에 요약 한 문장과 필수 section 5개(`### 언제 쓰나`, `### 쓰지 않는 경우`, `### 제약`, `### 접근성`, `### 예시`)가 순서대로 있는지, 링크한 심볼이 실제로 존재하는지 검사한다.
4. 주석 안의 수치와 기본값(`44`, `48`, `rows` 기본값, `pendingLabel` 기본값)을 실제 signature 기본값, 정본 문서 값과 대조하고, 토큰 이름과 React prop 이름이 나타나면 실패시킨다.
5. 의미 수준의 모순은 자동 검사가 잡지 못하므로 정본을 바꾸는 PR에서 해당 주석을 같이 고쳤는지 reviewer가 확인한다.

## 결과와 제약

- 타입이 막는 오용: 이름 없는 IconButton, 오류 메시지 없는 invalid, RadioOption이 아닌 RadioGroup 자식, SelectItem이 아닌 Select 자식, `CanonDialog`가 아닌 dialog 내용, footer 밖의 Compose `CanonDialogClose`, 초기값과 controlled 값의 동시 사용, 변경 채널 없는 편집 가능 field.
- debug assertion으로 남는 오용: 빈 문자열, key와 value 중복, 빈 option 목록, 비유한 숫자와 잘못된 범위, `rows < 1`, dialog 밖의 SwiftUI `CanonDialogClose`.
- SwiftUI `Binding<Value?>`는 "읽을 때 nil 가능, 쓸 때 nil 불가"를 표현하지 못한다. Canon은 RadioGroup과 Select에서 `nil`을 쓰지 않는다는 규칙을 주석과 구현으로 지킨다.
- 텍스트를 `String`으로 받으므로 SwiftUI 문자열 literal이 자동 지역화되지 않는다. 앱은 `String(localized:)`나 String Catalog 조회 결과를 넘긴다.
- iOS Dialog는 SwiftUI만으로 iOS 16.0에서 투명 배경 full-screen 표시를 할 수 없어 UIKit 표시 bridge가 필요하다. iOS 16.4 이상을 최소 버전으로 올리면 `fullScreenCover`와 `presentationBackground`로 바꿀 수 있다.
- Compose의 `TextField(value: String)` 계열은 `TextFieldState` overload 쪽으로 deprecated되고 있다. Canon public API는 `String` 값과 callback을 유지하고 내부 구현만 바꿀 수 있게 둔다.
- `ExposedDropdownMenuBox`의 anchor API는 material3 1.4.0에서 `ExposedDropdownMenuAnchorType`으로 바뀌었다. Android 구현은 사용할 material3 버전을 고정한 뒤 anchor 이름을 확인한다.
- 컴포넌트를 구현하는 PR이 `docs/foundations/properties.md`의 `## Platform translations` 아래 `### iOS and Android` 절에 그 컴포넌트의 표를 추가한다. [Mobile foundation](./mobile-foundation.md)의 미정 항목 중 Select 표시 방식, focus API 공개 범위, `xs` 제공 여부, Dialog 모바일 표현은 이 문서(결정 14, 16, 17, 18)로 연결했다.

## 미정

- 모바일 Button과 IconButton의 `xl`(56px) 제공 여부. React에는 2026-11-23에 추가됐다.
- Canon 고정 문구(`Loading`, required 문구, 증감 버튼 이름)의 지역화 자원 배포 방식. Swift Package의 String Catalog와 Android `strings.xml` 중 어떻게 제공할지는 패키지 배포 형식과 함께 정한다.
- Compose TextField의 autofill 연결(React `autoComplete`, iOS `.textContentType()`에 대응). Compose semantics `contentType` 기반 autofill API를 사용할 Compose 버전이 정해지면 결정한다.
- Android `pending` 상태 변경 낭독. focus된 node의 `stateDescription` 변경을 TalkBack이 읽는지 실제 기기로 확인한 뒤, 읽지 않으면 `liveRegion` 사용을 다시 정한다. iOS 알림도 VoiceOver로 검증하기 전에는 접근성 검증 완료로 보지 않는다.
- 선택 control(Checkbox, Switch, RadioGroup)의 `readOnly`. 제품에서 "보이지만 바꿀 수 없는 선택 상태"의 반복 요구가 생기고, 두 플랫폼의 보조 기술이 그 상태를 일관되게 읽는 방식이 확인되면 정한다.
- SwiftUI `.textContentType()`, `.keyboardType()`이 Canon field 내부 입력에 environment로 전달되는지. 공식 문서에 전달 범위가 없어 구현 때 확인하고, 전달되지 않으면 `CanonTextField`에 인자를 추가한다.

## 재검토 조건

1. 최소 지원 버전이 iOS 16.4 이상으로 오르면 Dialog의 UIKit bridge를 SwiftUI `fullScreenCover`와 `presentationBackground`로 바꾼다.
2. field label이나 Select item에 텍스트가 아닌 rich content가 필요한 사례가 반복된다.
3. `.focused()`나 `Modifier.focusRequester`가 Canon field 내부 입력에 전달되지 않아 앱이 focus를 옮기지 못한다. 그때 Canon focus 인자를 검토한다.
4. Select 목록이 길어 `Menu`나 dropdown으로 탐색하기 어렵다는 사례가 반복된다. 그때 ComboBox나 sheet 기반 선택을 별도 컴포넌트로 다룬다.
5. 모바일 밀도 높은 도구 화면에서 `sm`보다 작은 Button이 필요하다는 확인된 요구가 생긴다.
6. AlertDialog 공통 계약이 정해져 Dialog와 역할이 겹친다.

## 근거

- Canon 정본: [Component Properties](../foundations/properties.md)의 공통 계약과 React 번역
- Canon 결정: [Mobile foundation](./mobile-foundation.md), [Mobile tokens](./mobile-tokens.md), [Interaction foundation](./interaction-foundation.md), [Action style](./action-style.md)
- 컴포넌트 사용 판단: [Button](../components/button.md), [IconButton](../components/icon-button.md). 나머지 8개 컴포넌트 문서는 2026-11-23에 디자인을 다시 할 때까지 삭제되어 React 구현과 이 문서가 근거다
- React 번역과 오용 검사의 구현 근거: `packages/react/src/*.tsx`
- SwiftUI API surface typecheck: Xcode iOS Simulator SDK 26.2, `xcrun --sdk iphonesimulator swiftc -typecheck -target arm64-apple-ios16.0-simulator`, 2026-11-22 통과
- Compose API surface 컴파일: Kotlin 2.2.21 `K2JVMCompiler`, Compose ui·foundation·runtime 1.10.4 class와 Android SDK 36 `android.jar`, Compose compiler plugin 없음, 2026-11-22 통과
- Button variant 정본: [Action style](./action-style.md) 결정(2026-11-23). IconButton은 `destructive`를 두지 않고 기본값은 둘 다 `secondary`다
- [Swift API Design Guidelines](https://www.swift.org/documentation/api-design-guidelines/): enum case를 포함한 값 이름은 lowerCamelCase다
- [Kotlin coding conventions](https://kotlinlang.org/docs/coding-conventions.html): 함수 이름은 소문자로 시작한다. [Compose API guidelines](https://github.com/androidx/androidx/blob/androidx-main/compose/docs/compose-api-guidelines.md)의 Singletons, constants, sealed class and enum class values 절: 깊이 불변인 상수와 enum 값은 PascalCase다
- 주석 효과 실험: 2026-11-22, Claude Sonnet·Haiku, 5개 조건 20회, `swiftc` typecheck와 단언 채점(실행 전 v1, 결과를 본 뒤 고친 v2). `.swiftinterface`의 주석 누락은 `swiftc -emit-module -enable-library-evolution -emit-module-interface-path`로 확인했다.
- 외부 연구: [CloudAPIBench](https://arxiv.org/html/2407.09726v1)(저빈도 API에서 문서의 이득과 시그니처의 비중), [Tool Preferences Unreliable](https://arxiv.org/html/2505.18135v2)(단정 문구의 선택 왜곡), [CodeCrash](https://arxiv.org/html/2504.14119v3)(틀린 주석의 성능 저하), [AGENTS.md outperforms skills](https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals)(별도 문서의 발견 실패), [Adding Error Bars to Evals](https://arxiv.org/html/2411.00640v1)(소표본 평가의 검출 한계)
- [Human Interface Guidelines: Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility): iOS 기본 control 크기 44x44pt, 최소 28x28pt. Canon은 44pt를 하한으로 쓴다.
- [`TextField(_:text:axis:)`](https://developer.apple.com/documentation/swiftui/textfield/init(_:text:axis:)), [`lineLimit(_:reservesSpace:)`](https://developer.apple.com/documentation/swiftui/view/linelimit(_:reservesspace:)), [`ViewThatFits`](https://developer.apple.com/documentation/swiftui/viewthatfits): iOS 16.0
- [`TextField(_:value:format:prompt:)`](https://developer.apple.com/documentation/swiftui/textfield/init(_:value:format:prompt:)): `ParseableFormatStyle` 입력, iOS 16.0
- [`AccessibilityFocusState`](https://developer.apple.com/documentation/swiftui/accessibilityfocusstate), [`focused(_:equals:)`](https://developer.apple.com/documentation/swiftui/view/focused(_:equals:)), [`textSelection(_:)`](https://developer.apple.com/documentation/swiftui/view/textselection(_:)): iOS 15.0
- [`AccessibilityNotification.Announcement`](https://developer.apple.com/documentation/accessibility/accessibilitynotification/announcement): iOS 17.0. [`UIAccessibility.Notification.announcement`](https://developer.apple.com/documentation/uikit/uiaccessibility/notification/announcement): iOS 4.0
- [`AccessibilityActionKind.escape`](https://developer.apple.com/documentation/swiftui/accessibilityactionkind/escape): modal을 닫거나 작업을 취소하는 동작, iOS 13.0. [`accessibilityAdjustableAction(_:)`](https://developer.apple.com/documentation/swiftui/view/accessibilityadjustableaction(_:)): iOS 13.0
- [`presentationBackground(_:)`](https://developer.apple.com/documentation/swiftui/view/presentationbackground(_:)): iOS 16.4. [`fullScreenCover(isPresented:onDismiss:content:)`](https://developer.apple.com/documentation/swiftui/view/fullscreencover(ispresented:ondismiss:content:)): iOS 14.0
- [`UIModalPresentationStyle.overFullScreen`](https://developer.apple.com/documentation/uikit/uimodalpresentationstyle/overfullscreen): 표시 뒤에도 아래 view를 계층에서 제거하지 않는다
- [`Menu`](https://developer.apple.com/documentation/swiftui/menu), [`PickerStyle.menu`](https://developer.apple.com/documentation/swiftui/pickerstyle/menu): iOS 14.0
- [Swift `assert(_:_:file:line:)`](https://developer.apple.com/documentation/swift/assert(_:_:file:line:)): `-O` 빌드에서는 조건을 평가하지 않는다
- [Compose component API guidelines](https://github.com/androidx/androidx/blob/androidx-main/compose/docs/compose-component-api-guidelines.md): 필수 인자, 첫 선택 인자 `modifier`, 선택 인자, trailing content lambda 순서와 `MutableState` 인자 지양
- [Material3 `ExposedDropdownMenuBoxScope`](https://developer.android.com/reference/kotlin/androidx/compose/material3/ExposedDropdownMenuBoxScope): `menuAnchor(type: ExposedDropdownMenuAnchorType, ...)`, material3 1.4.0
- [`androidx.compose.ui.window` package](https://developer.android.com/reference/kotlin/androidx/compose/ui/window/package-summary)와 [`DialogProperties`](https://developer.android.com/reference/kotlin/androidx/compose/ui/window/DialogProperties): `Dialog(onDismissRequest, properties, content)`, `dismissOnBackPress`, `dismissOnClickOutside`
- [`androidx.compose.foundation.selection`](https://developer.android.com/reference/kotlin/androidx/compose/foundation/selection/package-summary): `selectableGroup`, `selectable`, `triStateToggleable`의 `role`
- [`SemanticsPropertyReceiver`](https://developer.android.com/reference/kotlin/androidx/compose/ui/semantics/SemanticsPropertyReceiver), [`LiveRegionMode`](https://developer.android.com/reference/kotlin/androidx/compose/ui/semantics/LiveRegionMode): `stateDescription`, `liveRegion`
- [Material3 `OutlinedTextField`](https://developer.android.com/reference/kotlin/androidx/compose/material3/OutlinedTextField.composable): `readOnly`, `minLines`, `String` overload의 deprecation
- [`minimumInteractiveComponentSize`](https://developer.android.com/reference/kotlin/androidx/compose/material3/minimumInteractiveComponentSize.modifier), [Compose accessibility API defaults](https://developer.android.com/develop/ui/compose/accessibility/api-defaults): 최소 48dp
- [`KeyboardType`](https://developer.android.com/reference/kotlin/androidx/compose/ui/text/input/KeyboardType), [`KeyboardOptions`](https://developer.android.com/reference/kotlin/androidx/compose/foundation/text/KeyboardOptions): `KeyboardType.Unspecified` 기본값, ui 1.7.0
- [`FocusRequester`](https://developer.android.com/reference/kotlin/androidx/compose/ui/focus/FocusRequester): `Modifier.focusRequester`와 `requestFocus`
