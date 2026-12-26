---
id: mobile-foundation
status: adopted
verified: 2026-11-23
navigation: architecture
navigationOrder: 3
---
# Mobile foundation

## Context

Canon은 `@canon/react`에서 Button, IconButton, Checkbox, Dialog, NumberField, RadioGroup, Select, Switch, TextArea, TextField를 제공한다. 2026-11-23부터 사용 문서와 Playground는 Button과 IconButton에만 있고, 나머지 컴포넌트는 React 구현만 있다. 모바일은 Button, IconButton, Checkbox, Switch, TextField를 구현했다.

[Interaction foundation](./interaction-foundation.md)의 재검토 조건 4번은 React 이외의 runtime을 같은 interaction model로 제공해야 할 때다. 모바일은 React Aria를 쓰지 않으므로 이 결정은 React runtime에만 적용하고, 모바일의 기준은 이 문서에서 따로 정한다.

목표는 Figma와 코드가 같은 모양을 복제하는 것이 아니라 디자인과 각 플랫폼이 같은 의미를 공유하는 것이다. Web에서 먼저 만든 구조를 그대로 옮기지 않고 iOS와 Android의 native 관점에서 공통 언어를 다시 확인했다.

## Decision

| # | 질문 | 결정 |
| --- | --- | --- |
| 1 | 공통 정본 | [Component Properties](../foundations/properties.md)의 공통 계약이 정본이다. React, iOS, Android public interface와 Figma property는 모두 번역본이다. `@canon/react`의 TypeScript는 React 번역의 구현 근거다. |
| 2 | 상태와 form | 공통 계약은 현재 값과 변경 알림의 의미만 정한다. `default*` 초기값 쌍, controlled와 uncontrolled 규칙, `name`·`form`·`type` 같은 form 제출 연결은 React 번역 규칙이다. |
| 3 | 이름 충돌 | 제품 의미는 Canon 이름을 쓰고, 플랫폼 메커니즘은 플랫폼 관례 이름을 쓴다. `checked`, `value`, `open`, `invalid`, `variant`는 유지한다. 예외는 [Mobile components](./mobile-components.md) 결정 24가 정한다(`validation`, SwiftUI `selection`·`text`). `disabled`는 Compose에서 `enabled`, SwiftUI에서 `.disabled()`로 번역하고, `onPress`는 `onClick`과 action closure로 번역한다. |
| 4 | 지원 범위 | SwiftUI와 Jetpack Compose만 지원한다. 최소 버전은 iOS 16과 Android minSdk 26이다. UIKit과 View 화면은 `UIHostingController`와 `ComposeView` interop으로 사용한다. |
| 5 | Dialog와 AlertDialog | iOS `.alert`와 Compose Material3 `AlertDialog`는 Dialog의 모바일 번역이 아니라 별도 컴포넌트 `AlertDialog`에 대응한다. AlertDialog의 공통 계약은 후속으로 정한다. 기존 Dialog의 모바일 표현은 정하지 않았고, sheet는 별도 컴포넌트 후보로 둔다. |
| 6 | size와 터치 영역 | 모바일 `size`는 고정 높이가 아니라 밀도다. 높이는 최소값으로만 정하고, 보이는 크기와 관계없이 터치 영역은 iOS 44pt, Android 48dp 이상이다. |
| 7 | 토큰 | 모바일 토큰 출력을 컴포넌트 구현보다 먼저 정한다. |
| 8 | 저장소 | Swift Package와 Android library를 이 저장소에서 관리한다. Swift Package는 저장소 루트의 `Package.swift`로 배포한다. |

## Responsibility boundaries

| 주체 | 소유하는 것 |
| --- | --- |
| 공통 계약 | 제품이 결정하는 상태와 콘텐츠의 의미, 필수 조건, variant 의미, 보이는 `size`가 터치 영역 하한을 낮추지 않는다는 규칙 |
| 플랫폼 번역 | 플랫폼 관례 이름과 타입, 상태 전달 방식, 표시 방식, 접근성 API 대응, 터치 영역 하한 값 |
| SwiftUI와 Compose | focus, pressed, 시스템 back과 dismiss, Dynamic Type과 글꼴 크기 계산, 보조 기술 동작 |
| Canon을 사용하는 앱 | 데이터와 비즈니스 상태, 권한, 요청과 오류 처리, 제품별 콘텐츠 |

## Consequences and constraints

- iOS 16을 지원하므로 iOS 17 API에 의존하지 않는다. 상태 관리는 `@Observable` 대신 `ObservableObject`를 쓰고, Checkbox의 접근성은 `.isToggle` trait 대신 button trait과 `accessibilityValue`로 표현한다. `performAccessibilityAudit` 같은 접근성 감사는 최소 지원 버전과 별개로 iOS 17 이상 simulator에서 실행할 수 있다.
- iOS `.alert`의 message는 서식 없는 텍스트만 받고, action은 `Text` label을 가진 control만 받는다. 그래서 React Dialog의 `DialogBody` rich content와 아이콘만 있는 `DialogClose`를 표현할 수 없다.
- Compose Material3 `AlertDialog`는 `icon`, `title`, `text`를 composable slot으로 받고, `DialogProperties`의 `dismissOnClickOutside`, `dismissOnBackPress`로 닫기 조건을 정할 수 있어 Dialog의 내용 대부분을 표현할 수 있다. 그래도 두 플랫폼에서 같은 이름이 같은 의미를 갖도록, iOS alert와 짝을 이루는 Compose `AlertDialog`도 Dialog의 번역으로 두지 않고 AlertDialog에 대응시킨다. Compose에서 Dialog를 `AlertDialog`, `BasicAlertDialog`, `Dialog` 중 무엇으로 구현할지는 Dialog의 모바일 표현과 함께 정한다.
- 모바일에는 HTML form이 없으므로 form 제출 연결 prop을 만들지 않는다.
- 모바일 Button은 `xs`를 제공하지 않는다([Mobile components](./mobile-components.md) 결정 16).
- Dialog의 모바일 표현은 [Mobile components](./mobile-components.md) 결정 17, 모바일 Select 표시 방식은 결정 18, 모바일 focus API의 공개 범위는 결정 14가 정했다. sheet는 별도 컴포넌트 후보로 따로 다룬다.
- 모바일 토큰 결정 문서는 Swift와 Kotlin 출력 형식, pt·dp·sp 단위와 행간·자간 변환, 다크 appearance, brand·tint 테마 전달, shadow와 elevation 대응, Pretendard 번들링과 Dynamic Type 스케일 곡선을 다룬다. 출력 형식과 생성 도구는 [Mobile tokens](./mobile-tokens.md)가 정했다.
- SwiftPM은 저장소 루트의 `1.2.3` 또는 `v1.2.3` 형태 git tag로 버전을 읽는다. changesets의 `@canon/react@x.y.z` tag와 한 저장소에 공존하므로 iOS 버전을 JS와 독립적으로 올리는 방식은 첫 배포 전에 정한다.

## Open questions

- AlertDialog의 공통 계약과 React 번역
- iOS 버전 tag 규칙과 Android Maven 배포 위치
- 공통 계약과 Swift·Kotlin public interface를 자동 대조하는 방법

## Revisit when

1. 실제 사용 앱이 iOS 16이나 minSdk 26보다 낮은 버전을 지원해야 한다.
2. UIKit이나 View 화면에서 interop으로 해결할 수 없는 사용 사례가 반복된다.
3. AlertDialog 공통 계약에 플랫폼 기본 alert로 표현할 수 없는 요구가 생긴다.
4. 루트 `Package.swift`와 changesets tag가 실제 배포에서 충돌한다.

## Rationale

- 2026-11-16 Canon Mobile 협업 방향 검토에서 사용자가 확정한 결정
- [Component Properties](../foundations/properties.md), [Interaction foundation](./interaction-foundation.md)
- [Human Interface Guidelines: Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility): iOS 기본 control 크기 44x44pt, 최소 control 크기 28x28pt. Canon은 기본값 44pt를 터치 영역 하한으로 채택한다.
- [Android accessibility: touch target size](https://developer.android.com/guide/topics/ui/accessibility/apps#large-controls): 최소 터치 영역 48dp
- [SwiftUI `alert(_:isPresented:actions:message:)`](https://developer.apple.com/documentation/swiftui/view/alert%28_:ispresented:actions:message:%29): iOS alert의 action과 message 제약
- [Compose Material3 `AlertDialog`](https://developer.android.com/reference/kotlin/androidx/compose/material3/package-summary): composable slot과 `DialogProperties`
- [Swift Package Manager: Releasing and publishing a Swift package](https://docs.swift.org/latest/documentation/packagemanagerdocs/releasingpublishingapackage): 저장소 루트의 `Package.swift` manifest와 major·minor·patch를 모두 갖춘 semantic version tag
- [SwiftPM `Version(tag:)`](https://github.com/swiftlang/swift-package-manager/blob/main/Sources/Basics/Version%2BExtensions.swift): tag 앞의 `v`를 떼고 버전을 읽는다
