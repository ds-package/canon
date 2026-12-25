---
verified: 2026-12-25
navigation: component
---
# Grid

자식을 같은 너비의 열에 배치합니다.

## 선택

### 언제 쓰나

- 여러 카드나 목록 항목을 같은 너비의 열에 놓을 때 씁니다.

### 쓰지 않는 경우

- 자식을 한 방향으로 쌓을 때는 [Stack](./stack.md)을 씁니다.

## Basic usage

```tsx
import { Grid } from '@canon/react'

<Grid as="ul" columns={2} gap="200"><li>요약</li><li>상세 내용</li></Grid>
```

목록 의미가 필요하면 `as="ul"` 또는 `as="ol"`을 지정하고 직접 자식으로 `li`를 넣습니다. 목록 표식은 표시하지 않습니다. 읽는 순서는 DOM 순서를 따릅니다. 열 수는 화면 폭에 따라 바뀌지 않습니다.
좁은 화면에서 줄어들지 않는 내용에는 1~2열을 씁니다.

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `children` | `ReactNode` | 소스 순서대로 배치할 항목입니다. |
| `as` | `'div' \| 'ul' \| 'ol'` | 기본값은 `div`입니다. 목록의 순서에 의미가 있으면 `ol`을 씁니다. |
| `columns` | `1 \| 2 \| 3 \| 4` | 기본값은 `2`입니다. 같은 너비로 배치할 열 수입니다. |
| `gap` | `StackProps['gap']` | 기본값은 `100`입니다. [Stack](./stack.md)과 같은 간격 단계를 사용합니다. |

## Playground

예제에서 배치와 구성 요소를 확인할 수 있습니다.
