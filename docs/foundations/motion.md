---
verified: 2026-12-24
navigation: foundation
navigationOrder: 5
---
# Motion

모션 시간은 코드 전용 프리미티브 토큰입니다.
값의 원천은 [duration.json](../../packages/tokens/tokens/duration.json)입니다.

| 단계 | CSS 변수 | 값 | 현재 사용처 |
| --- | --- | --- | --- |
| `fast` | `--duration-fast` | 120ms | Switch의 배경색과 손잡이 전환 |
| `normal` | `--duration-normal` | 160ms | Dialog의 배경과 패널 등장 |
| `slow` | `--duration-slow` | 640ms | Button 로딩 표시와 Spinner의 한 바퀴 |

타이밍 함수는 각 컴포넌트의 CSS에서 정합니다.
콘텐츠를 화면에 유지하는 시간은 모션 시간과 별개로 정합니다.
