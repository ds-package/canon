---
verified: 2026-12-24
navigation: foundation
navigationOrder: 5
---
# Motion

모션 토큰은 시간과 속도 곡선을 정의합니다.
값의 원천은 [motion.json](../../packages/tokens/tokens/motion.json)입니다.

## 원시 토큰

시간 토큰의 이름은 밀리초 값입니다.
`duration.50`부터 `duration.600`까지 50, 100, 150, 200, 250, 300, 400, 500, 600ms를 제공합니다.

| 곡선 | 값 |
| --- | --- |
| `easing.decelerate` | `cubic-bezier(0.08, 0.82, 0.17, 1)` |
| `easing.accelerate` | `cubic-bezier(0.3, 0, 1, 1)` |
| `easing.balanced` | `cubic-bezier(0.36, 0, 0.12, 1)` |
| `easing.linear` | `linear` |

## 쓰임 토큰

컴포넌트는 목적에 맞는 `--motion-<use>-duration`과 `--motion-<use>-easing`을 함께 씁니다.

| 쓰임 | 시간 | 곡선 | 적용 대상 |
| --- | --- | --- | --- |
| `enter` | 200ms | `decelerate` | 화면 위에 나타나는 표면의 등장 |
| `exit` | 150ms | `accelerate` | 화면 위에 나타났던 표면의 퇴장 |
| `move` | 250ms | `balanced` | 위치와 크기 전환, 레이아웃 이동 |
| `expand` | 300ms | `decelerate` | 접혀 있던 영역의 펼침 |
| `collapse` | 200ms | `accelerate` | 펼쳐진 영역의 접힘 |
| `transition` | 400ms | `balanced` | 화면과 페이지 전환 |
| `press` | 100ms | `balanced` | 눌렀을 때의 즉각적인 피드백 |
| `hover` | 100ms | `balanced` | 포인터 상태 변화 |
| `continuous` | 없음 | `linear` | Spinner와 진행 바의 연속 움직임 |

`continuous`의 반복 주기는 컴포넌트가 정합니다.
Button의 로딩 표시와 Spinner는 컴포넌트 스타일에서 `duration.600`을 공통 주기로 사용합니다.
500ms와 600ms는 쓰임 시간으로 배정하지 않습니다.
콘텐츠를 화면에 유지하는 시간은 모션 시간과 별개로 정합니다.
Skeleton은 `duration.600`과 `transition`의 곡선으로 배경색을 번갈아 표시하고, Accordion은 `expand`와 `collapse` 토큰으로 패널 높이를 전환합니다.

## 모션 감소

기기에서 모션 감소를 켜면 Dialog의 등장 모션과 Switch의 전환을 끕니다.
Button의 로딩 표시와 Spinner는 정적인 링으로 진행 중 상태를 표시합니다.
모션 감소를 켜면 Skeleton의 배경색 움직임과 Accordion의 패널 높이 전환을 끕니다.
