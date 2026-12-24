---
verified: 2026-12-24
navigation: component
---
# ListItem

표시용 목록의 한 줄을 구성합니다.

## 선택

### 언제 쓰나

- 이름, 선택적 보조 설명, 앞뒤 표시 요소를 목록으로 보여 줄 때 씁니다.

### 쓰지 않는 경우

- 팝업에서 실행할 명령은 [Menu](./menu.md)의 MenuItem을 씁니다.

## Basic usage

```tsx
import { Badge, List, ListItem } from '@canon/react'

<List>
  <ListItem description="이번 주 공유 자료" trailing={<Badge>PDF</Badge>}>
    주간 보고서
  </ListItem>
  <ListItem>지난 보고서</ListItem>
</List>
```

`List`는 `children`으로 `ListItem`을 직접 받아 `ul`로 렌더합니다. 배열이나 조건부 항목을 전달할 수 있습니다. `ListItem`은 `li`로 렌더하고 `List` 밖에서 사용하면 오류를 냅니다. 슬롯에는 배지나 아이콘 같은 표시 요소를 넣습니다. 장식 아이콘은 `aria-hidden`으로 숨깁니다.

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `children` | `string` | 비어 있지 않은 주 글자입니다. |
| `description` | `string` | 보조 설명입니다. |
| `leading` | `ReactNode` | 글자 앞의 선택적 표시 요소입니다. |
| `trailing` | `ReactNode` | 글자 뒤의 선택적 표시 요소입니다. |

## Playground

글자 한 줄과 설명 및 앞뒤 요소를 갖춘 줄을 확인할 수 있습니다.
