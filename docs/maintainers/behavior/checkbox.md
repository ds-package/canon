# Checkbox 동작 계약

상태: 초안. 채택 전까지는 구현을 바꾸는 근거로 쓰지 않습니다.

세 플랫폼의 Checkbox가 함께 지킬 동작을 한곳에 모은 문서입니다. prop 이름과 타입은 [Component Properties](../../foundations/properties.md), 색과 치수는 토큰과 각 구현이 정본이며 여기에 다시 적지 않습니다.

## 상태

| 이름 | 값 | 주인 |
| --- | --- | --- |
| `checked` | 선택됨, 선택 안 됨 | 호출자. React는 `defaultChecked`를 쓰면 컴포넌트가 가집니다. |
| `indeterminate` | 켜짐, 꺼짐 | 호출자. 세 번째 값이 아니라 표시입니다. |

## 동작

| ID | 사건 | 조건 | 결과 |
| --- | --- | --- | --- |
| `press` | control이나 label을 누름 | 사용 가능 | `checked`의 반대 값을 알립니다. |
| `press-controlled` | 누름 | 호출자가 `checked`를 바꾸지 않음 | 표시가 그대로입니다. |
| `press-mixed` | 누름 | `indeterminate`, 사용 가능 | `checked`의 반대 값을 알립니다. `indeterminate`는 호출자가 해제합니다. |
| `press-disabled` | 누름 | `disabled` | 알리지 않습니다. |
| `press-read-only` | 누름, 키보드 | `readOnly` | 알리지 않습니다. focus는 받습니다. React에만 있습니다. |
| `press-support-text` | description이나 오류 문구를 누름 | 항상 | 바뀌지 않습니다. |
| `announce-state` | 보조 기술이 읽음 | 항상 | 선택, 선택 안 됨, 혼합 중 하나를 알립니다. `required`도 알립니다. |
| `announce-support-text` | 보조 기술이 읽음 | description이나 오류가 있음 | label과 함께 전달합니다. |

## 테스트 대조

2026-12-19에 테스트 코드를 읽고 대조했습니다. 테스트를 실행한 결과가 아닙니다. `없음`은 이 동작을 직접 확인하는 테스트를 찾지 못했다는 뜻이며, 구현이 틀렸다는 뜻이 아닙니다.

| ID | React | SwiftUI | Compose |
| --- | --- | --- | --- |
| `press` | 있음. label 글자를 직접 누르지는 않습니다. | 없음 | 있음. label 글자를 직접 누르지는 않습니다. |
| `press-controlled` | 있음 | 없음 | 없음 |
| `press-mixed` | 있음 | 없음 | 없음. 혼합이면서 `enabled = false`인 경우만 확인합니다. |
| `press-disabled` | 일부. 값이 그대로인지만 보고 알림은 확인하지 않습니다. | 없음 | 있음 |
| `press-read-only` | 일부. 알림과 focus는 확인하지 않습니다. | 해당 없음 | 해당 없음 |
| `press-support-text` | 없음 | 일부. 접근성 영역 높이만 확인합니다. | 있음 |
| `announce-state` | 있음 | 있음 | 있음 |
| `announce-support-text` | 있음 | 있음 | 있음 |

코드를 읽은 범위에서 세 구현은 이 표와 어긋나지 않았습니다. 먼저 채울 빈칸은 SwiftUI의 누르기 전체와 Compose의 `press-mixed`입니다.
