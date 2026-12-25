---
verified: 2026-12-25
navigation: component
---
# OverflowList

가로 한 줄의 폭이 부족하면 뒤쪽 항목을 접고 숨긴 항목의 수를 알립니다.

## 선택

### 언제 쓰나

- 가로 한 줄을 유지하면서 들어갈 수 있는 앞쪽 항목을 먼저 보여 줄 때 씁니다.

### 쓰지 않는 경우

- 관련 동작을 화살표 키로 탐색해야 하면 [Toolbar](./toolbar.md)를 씁니다.
- 폭과 관계없이 관련 명령을 버튼 하나로 열어야 하면 [Menu](./menu.md)를 씁니다.

## Basic usage

```tsx
import { OverflowList } from '@canon/react'

<OverflowList
  items={[
    { id: "intro", children: "소개" },
    { id: "setup", children: "설치" },
    { id: "options", children: "설치 옵션" },
  ]}
  overflowLabel="숨긴 항목 {count}개"
/>
```

서버와 첫 렌더에서는 모두 표시하고 실제 폭을 잰 뒤에 뒤쪽 항목을 숨깁니다.
하이드레이션 전에는 폭을 벗어난 항목도 한 줄로 보입니다.
부모가 폭을 정하는 자리에 둡니다. flex 행에서는 늘어나는 요소로 감쌉니다.
숨긴 항목은 Tab 순서와 접근성 트리에서 제외합니다.
포커스가 있던 항목을 숨길 때 더 보기 자리에 버튼이나 링크가 있으면 그곳으로 포커스를 옮깁니다. 개수만 표시하면 포커스가 해제될 수 있습니다.
`renderOverflow`에 숨긴 항목을 원래 순서로 넘기고 두 번째 인자로 숨긴 항목 수를 넘깁니다. 더 보기 버튼이 필요하면 [Menu](./menu.md) 또는 [Popover](./popover.md)를 그릴 수 있습니다.
더 보기 버튼이 접히지 않도록 컨테이너의 최소 너비를 확보합니다.
접힌 항목 수가 늘어날 때 더 보기 버튼의 너비를 유지하거나 늘립니다.
서버 컴포넌트에서는 기본 개수 표시를 쓸 수 있습니다. `renderOverflow` 함수는 클라이언트 컴포넌트에서 전달합니다.
세로 방향과 앞쪽부터 숨기는 방식은 제공하지 않습니다.

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `items` | `readonly OverflowListItem[]` | 필수입니다. 각 항목에 고유한 `id`와 표시할 `children`을 지정합니다. |
| `overflowLabel` | `string` | 필수입니다. 서비스 언어로 작성하고 `{count}`에 숨긴 항목의 수를 넣습니다. |
| `renderOverflow` | `(items: readonly OverflowListItem[], count: number) => ReactNode` | 생략하면 `+N`을 표시합니다. 접힌 항목이 있을 때만 호출합니다. |

## Playground

목록 너비를 바꿔 펼쳐지는 순서를 보고 더 보기 메뉴에서 접힌 항목을 확인할 수 있습니다.
