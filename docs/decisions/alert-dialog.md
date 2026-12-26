---
id: alert-dialog
status: proposed
verified: 2026-11-22
navigation: architecture
navigationOrder: 7
---
# AlertDialog

## 맥락

[Mobile foundation](./mobile-foundation.md) 결정 5는 iOS `.alert`와 Compose Material3 `AlertDialog`를 Dialog의 모바일 번역이 아니라 별도 컴포넌트 AlertDialog에 대응시키고, AlertDialog의 공통 계약을 후속으로 남겼다. 같은 문서의 미정에는 "AlertDialog의 공통 계약과 React 번역"이, 재검토 조건 3에는 "AlertDialog 공통 계약에 플랫폼 기본 alert로 표현할 수 없는 요구가 생긴다"가 있다.

`@canon/react`에는 Dialog만 있다. Dialog 문서는 2026-11-23에 디자인을 다시 할 때까지 삭제되어 React 구현(`packages/react/src/components/dialog/Dialog.tsx`)이 근거다. 2026-11-22에 Figma 파일 `9GZgtyTnVbm2YfJoadmIjp`를 다시 읽은 결과 AlertDialog component는 없다. Modal 페이지(`288:7040`)의 `Modal`은 Canon Dialog에 대응한다(2026-11-15 Figma inventory).

이 문서는 AlertDialog의 공통 계약 제안이다. 2026-11-22 사용자 결정을 반영했지만 status는 `proposed`이고, 채택 전에는 어느 표면에도 public interface를 만들지 않는다.

### 문서 위치

이 계약은 [Component Properties](../foundations/properties.md)의 공통 계약 표에 바로 넣지 않고 결정 문서로 둔다(2026-11-22 사용자 결정).

- 공통 계약 표는 property 하나의 의미를 적는 표다. 컴포넌트 하나의 목적, Dialog와의 경계, 닫기 규칙, 플랫폼 번역을 담을 칸이 없다.
- 결정 문서는 `status`로 제안과 채택을 구분한다. 사용자가 채택하기 전에 공통 계약 표에 이름을 넣으면 docs validator가 그 이름을 React prop으로 읽는다.
- 채택하면 [Mobile components](./mobile-components.md)와 같은 절차로 공통 계약 행을 `docs/foundations/properties.md`로 옮기고, 이 문서에는 이유와 재검토 조건만 남긴다.

## 결정

| # | 질문 | 결정 |
| --- | --- | --- |
| 1 | 목적 | 사용자가 지금 답해야 하는 짧은 확인과 알림이다. 되돌리기 어려운 동작을 실행하기 전의 확인, 진행을 막는 문제를 알리고 응답을 받는 경우에 쓴다. 정보만 전하고 할 일이 없는 알림, 흔하고 되돌릴 수 있는 동작, 앱 시작 시 알림에는 쓰지 않는다(Apple HIG Alerts). |
| 2 | Dialog와의 경계 | AlertDialog는 제목, 서식 없는 메시지, 텍스트 label의 action만 가진다. rich content, form 입력, 목록 선택, 아이콘만 있는 닫기 버튼, 호출자가 정하는 레이아웃이 필요하면 Dialog를 쓴다. iOS alert는 텍스트 필드를 넣을 수 있지만 Canon AlertDialog에는 넣지 않는다. |
| 3 | 제목 | 필수 텍스트다. 상황을 짧고 구체적으로 쓴다. Compose `AlertDialog`의 `title`은 선택 slot이지만 Canon은 두 플랫폼에서 같은 계약을 위해 필수로 둔다. |
| 4 | 메시지 | 선택 텍스트다. 서식, 링크, 아이콘을 넣지 않는다. iOS alert의 message는 서식 없는 텍스트만 지원한다. |
| 5 | action 구성 | confirm 한 개는 필수이고 cancel은 0개 또는 한 개다. 최대 두 개다. 1차 근거는 Compose Material3 `AlertDialog`가 `confirmButton`(필수)과 `dismissButton`(선택) slot 두 개만 두는 것이다. Figma Modal의 `_ModalActions`(`288:7968`)도 버튼 두 개를 배치하고 `.type=[horizontal-fill, vertical, flush-right, flush-left]`를 가진다(2026-11-22 확인, 보조 근거). 정보 알림은 confirm 하나(예: "Done")다. action label은 비어 있지 않은 텍스트이며 동작 결과를 동사로 쓴다. |
| 6 | action 역할 | 역할은 `cancel`과 `confirm` 두 개다. confirm은 Button의 행동 의미 `variant` 중 `primary`(기본) 또는 `destructive`를 받는다. 되돌리기 어려운 동작의 결과를 action에 표시하는 [Action style](./action-style.md) 결정의 Button `destructive`와 같은 의미다. |
| 7 | 닫기 | 모든 action은 실행한 뒤 AlertDialog를 닫고 열림 상태 변경을 알린다. 플랫폼 닫기 동작(Android back, iOS의 hardware Escape)은 cancel action이 있으면 그 action과 같은 결과다. cancel action이 없으면 플랫폼 닫기 동작으로 닫지 않는다. scrim 탭으로는 닫지 않는다. 확인에 명시적인 답을 요구하기 위해서다. |
| 8 | 열림 상태 | 공통 계약의 지속 상태 `open`, `onOpenChange`를 쓴다. 초기값만 받는 상태는 없다. |
| 9 | Button variant와의 관계 | 되돌리기 어려운 동작의 confirm action은 `destructive`이고 Button `destructive`와 같은 의미다. iOS는 시스템 alert의 `ButtonRole.destructive`로, Compose는 Canon Button `destructive`로 그린다. 보이는 label 없는 파괴 action은 없다. 사용자가 의도해서 고른 파괴 동작의 확인에도 `destructive`를 쓸지는 미정이다. |
| 10 | 시각 | iOS는 시스템 `.alert`이므로 Canon 토큰, Pretendard, Button 시각이 적용되지 않는다. Android는 Material3 `AlertDialog`에 [Mobile tokens](./mobile-tokens.md) 결정 8에 따라 Canon 값을 직접 넘긴다. |
| 11 | React | React에는 AlertDialog를 두지 않는다. AlertDialog는 모바일 전용이고 web은 Dialog를 쓴다. Figma에 AlertDialog가 생기면 다시 연다. |
| 12 | 범위 | [Mobile components](./mobile-components.md)에 합치지 않고 이 결정으로 따로 둔다. 채택 후 모바일 signature를 정한다. |

## 검토한 대안

- **action 세 개 이상:** Apple HIG는 alert에 버튼을 세 개까지 두지만, Figma `_ModalActions`는 두 개를 배치하고 Compose에서는 한 slot에 버튼 두 개를 넣고 셋째 역할을 새로 정해야 한다. 선택지가 여러 개면 HIG는 alert 대신 action sheet를 권한다.
- **confirm의 `tone`:** 2026-11-22 오전에는 Button을 표현 축(`variant`·`tone`)으로 나누는 안에 맞춰 confirm이 `tone=negative`를 받게 했다. 같은 날 사용자가 Button의 행동 의미 `variant`를 유지하기로 하면서 confirm도 Button과 같은 `destructive`를 쓴다. iOS `ButtonRole.destructive`와도 이름이 1:1이다.
- **scrim 탭으로 닫기:** Compose `DialogProperties`의 기본값은 닫기지만, 되돌리기 어려운 확인이 실수로 취소 또는 무응답 상태로 끝날 수 있다.
- **React AlertDialog:** React Aria Components 1.22.1 `Dialog`는 `role="alertdialog"`를 받으므로 구현할 수는 있다. Figma에 AlertDialog가 없어 web 시각 정의 근거가 없으므로 두지 않는다.

## 의도한 파괴 동작의 표시(미정)

HIG는 사용자가 의도해서 고른 파괴 동작(예: Empty Trash)을 확인하는 alert에는 destructive style을 쓰지 않는다. Canon Button 규칙은 되돌리기 어려운 동작에 `destructive`를 쓴다. 두 규칙이 다르므로 디자이너 확인 전까지 미정이다.

Figma ModalContent 예시("Delete user")의 Delete 버튼은 이전 Button component(`Button/solid/default/md/informative`)의 instance다. 현재 Button 조합으로 그린 것이 아니므로 이 질문의 근거로 삼지 않는다.

## 플랫폼 번역 초안

아래는 채택 전 대응표다. 실제 signature는 채택 후 [Mobile components](./mobile-components.md)나 후속 문서가 API surface 파일과 함께 정한다.

| 공통 계약 | SwiftUI | Compose |
| --- | --- | --- |
| `open`, `onOpenChange` | `.alert(_:isPresented:actions:message:)`의 `isPresented: Binding<Bool>`. Canon 인자 이름은 `open`이다([Mobile components](./mobile-components.md) 결정 10) | `open: Boolean`, `onOpenChange: (Boolean) -> Unit`. `open`이 `true`일 때만 `AlertDialog`를 compose하고, `onDismissRequest`를 `onOpenChange(false)`로 번역한다 |
| 제목 | `.alert`의 title. 텍스트를 `String`으로 받는다 | `title` slot에 Canon 텍스트 스타일로 그린다 |
| 메시지 | `message` closure의 `Text` 하나 | `text` slot |
| cancel action | `Button(label, role: .cancel)` | `dismissButton` slot |
| confirm action | role 없는 `Button`. `destructive`면 `role: .destructive` | `confirmButton` slot. Canon Button `primary` 또는 `destructive`로 그린다 |
| action 뒤 닫기 | 시스템이 action 실행 뒤 alert를 닫는다 | Material3 `AlertDialog`는 버튼에 이벤트를 연결하지 않으므로 Canon이 action 뒤 `onOpenChange(false)`를 호출한다 |
| 플랫폼 닫기 동작 | 시스템 동작. cancel 없는 alert의 hardware Escape 동작은 미확인 | `DialogProperties.dismissOnBackPress`. 기본값은 `true`이며, cancel이 없으면 `false`로 둔다 |
| scrim 탭 | 닫지 않는다. 시스템 alert의 바깥 탭 동작은 미확인 | `DialogProperties.dismissOnClickOutside = false`. 기본값은 `true`다 |
| 접근 가능한 이름 | 시스템 alert가 제목과 메시지를 읽는다 | 미확인. `AlertDialog`가 제목을 dialog 이름으로 노출하는지 구현 때 확인한다 |

- iOS에서 action이 없으면 시스템이 "OK" action을 넣고, cancel action은 자동으로 넣지 않는다. Canon은 confirm action을 필수로 두어 시스템 기본 action에 기대지 않는다.
- iOS alert의 action은 `Text` label을 가진 control만 표시하고 다른 view는 생략한다. 그래서 Canon action label은 텍스트뿐이다.
- iOS 26의 `ButtonRole.confirm`, `ButtonRole.close`는 iOS 16 최소 지원 버전에서 쓸 수 없으므로 번역에 쓰지 않는다.
- iOS는 role과 prominence로 버튼 순서를 바꿀 수 있다. Canon은 action 순서를 public 계약으로 두지 않고 플랫폼 배치를 따른다. HIG는 cancel을 leading 쪽이나 아래쪽에 둔다.
- Compose에서 `AlertDialog`와 `BasicAlertDialog` 중 무엇으로 구현할지는 public 계약이 아니며 구현 때 정한다. `BasicAlertDialog`는 내용과 스타일을 호출자가 모두 그린다.

## 결과와 제약

- iOS AlertDialog는 시스템 alert이므로 Canon이 시각을 통제하지 못한다. Android AlertDialog와 iOS AlertDialog는 다르게 보인다.
- 두 플랫폼 모두 action은 텍스트 label뿐이므로 action에 아이콘이나 rich content를 넣는 요구는 Dialog로 보낸다.
- confirm action을 필수로 두면 "확인 없이 닫기만 하는" alert는 만들 수 없다. 정보 알림도 confirm label(예: "Done")을 쓴다.
- web의 확인 prompt는 Dialog로 만든다. React Dialog 문서는 바꾸지 않는다.
- 이 제안이 채택되면 [Mobile foundation](./mobile-foundation.md)의 미정 "AlertDialog의 공통 계약과 React 번역"을 이 문서로 연결한다.

## 미정

- 사용자가 의도해서 고른 파괴 동작의 확인에 `destructive`를 쓸지. 디자이너가 확인한다.
- 텍스트 입력이 필요한 확인(비밀번호 재입력 등)을 Dialog로 보낼지, AlertDialog의 후속 확장으로 둘지
- 여러 선택지를 고르는 action sheet(iOS `confirmationDialog`)를 별도 컴포넌트로 둘지. `confirmationDialog`는 iOS 16에서 쓸 수 있다.
- iOS 시스템 alert의 바깥 탭 동작과, cancel 없는 alert의 hardware Escape 동작. 공식 문서에 없어 구현 때 확인한다.
- Compose `AlertDialog`의 접근 가능한 이름 노출
- Material 3 dialog guideline의 action 개수와 배치 권고. m3.material.io 본문을 읽지 못했다.

## 재검토 조건

1. AlertDialog에 rich content나 아이콘 action이 반복해서 필요하다. 그때는 Dialog의 모바일 표현을 먼저 정한다.
2. 최소 지원 버전이 iOS 26 이상이 되어 `ButtonRole.confirm`, `ButtonRole.close`를 쓸 수 있다.
3. 플랫폼 기본 alert로 표현할 수 없는 요구가 생긴다([Mobile foundation](./mobile-foundation.md) 재검토 조건 3).
4. Figma에 AlertDialog component가 생긴다. 그때 React 제공 여부와 action 구성을 다시 연다.

## 근거

- Canon 정본: [Component Properties](../foundations/properties.md)의 공통 계약, [Action style](./action-style.md) 결정(Button `variant`)
- Canon 결정: [Mobile foundation](./mobile-foundation.md) 결정 5와 결과와 제약, [Mobile tokens](./mobile-tokens.md) 결정 8, [Mobile components](./mobile-components.md) 결정 10, 17
- 컴포넌트 사용 판단: [Button](../components/button.md), Dialog(React 구현)
- 2026-11-22 사용자 결정: 문서 위치, action 구성과 역할, scrim 탭, 시각, React 미제공, 범위
- Figma 파일 `9GZgtyTnVbm2YfJoadmIjp`: Modal 페이지 `288:7040`, `_ModalActions` `288:7968`의 버튼 두 개와 `.type=[horizontal-fill, vertical, flush-right, flush-left]`, AlertDialog component 없음, ModalContent "Delete user" 예시의 Delete 버튼은 `Button/solid/default/md/informative` instance. 2026-11-22 확인
- [Human Interface Guidelines: Alerts](https://developer.apple.com/design/human-interface-guidelines/alerts): alert는 제목, 선택 설명, 버튼 세 개까지. 정보만 전하는 alert와 흔하고 되돌릴 수 있는 동작의 alert를 피한다. 파괴 action에는 Cancel을 함께 둔다. 의도해서 고른 파괴 동작에는 destructive style을 쓰지 않는다. 여러 선택지는 action sheet를 쓴다. 2026-11-22 확인
- [SwiftUI `alert(_:isPresented:actions:message:)`](https://developer.apple.com/documentation/swiftui/view/alert(_:ispresented:actions:message:)): iOS 16.0. 모든 action은 실행 뒤 alert를 닫는다. action이 없으면 "OK"를 넣고 cancel은 넣지 않는다. iOS에서 action은 `Text` label만, message는 서식 없는 텍스트만 지원한다. 2026-11-22 확인
- [SwiftUI `ButtonRole`](https://developer.apple.com/documentation/swiftui/buttonrole): `cancel`, `destructive`는 iOS 15.0, `confirm`, `close`는 iOS 26.0. 2026-11-22 확인
- [SwiftUI `confirmationDialog(_:isPresented:titleVisibility:actions:message:)`](https://developer.apple.com/documentation/swiftui/view/confirmationdialog(_:ispresented:titlevisibility:actions:message:)): iOS 16.0. cancel role 버튼이 기본 닫기 action을 대신한다. 2026-11-22 확인
- [Compose Material3 `AlertDialog`](https://developer.android.com/reference/kotlin/androidx/compose/material3/AlertDialog.composable): `confirmButton` 필수, `dismissButton`, `icon`, `title`, `text`는 nullable slot. `onDismissRequest`는 바깥 탭과 back에서 호출되고 dismiss button에서는 호출되지 않는다. 버튼 이벤트는 호출자가 연결한다. 2026-11-22 확인
- [Compose dialog guide](https://developer.android.com/develop/ui/compose/components/dialog): `AlertDialog`의 slot 구성. 복잡한 버튼 구성은 `Dialog`를 쓴다. 2026-11-22 확인
- [`DialogProperties`](https://developer.android.com/reference/kotlin/androidx/compose/ui/window/DialogProperties): `dismissOnBackPress`, `dismissOnClickOutside` 기본값 `true`. 2026-11-22 확인
- React Aria Components 1.22.1 `DialogProps`(`react-aria/useDialog`의 `AriaDialogProps`): `role?: 'dialog' | 'alertdialog'`, 기본 `dialog`. 설치된 type 선언으로 확인
