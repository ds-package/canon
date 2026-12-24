---
verified: 2026-12-24
navigation: component
---
# Stack

자식을 한 방향으로 쌓고 Canon 간격을 적용합니다.

## 선택

### 언제 쓰나

- 형제 요소 사이에 일정한 간격을 둘 때 씁니다.

### 쓰지 않는 경우

- 목록의 의미가 필요하면 HTML ul 또는 ol과 li를 씁니다.

## Basic usage

```tsx
import { Stack } from '@canon/react'

<Stack gap="200"><div>요약</div><div>상세 내용</div></Stack>
```

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `children` | `ReactNode` | 소스 순서대로 배치할 요소입니다. |
| `direction` | `'vertical' \| 'horizontal'` | 기본값은 vertical입니다. |
| `gap` | `'0' \| '025' \| '050' \| '075' \| '100' \| '150' \| '200' \| '250' \| '300' \| '400' \| '500' \| '600' \| '800' \| '1000' \| '1200'` | 기본값은 100입니다. Stack 자식 사이에 spacing 토큰을 적용합니다. |
| `align` | `'start' \| 'center' \| 'end' \| 'stretch'` | 기본값은 stretch입니다. 배치 방향과 직교하는 축으로 자식을 정렬합니다. |

## Playground

모든 간격 단계를 비교하고 배치 방향과 정렬을 바꿔 볼 수 있습니다.
