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

`List`는 `ul`로 렌더하며 ListItem에 목록 문맥을 제공해 목록 밖에서 쓰는 오류를 막습니다.
Fragment, 컴포넌트, 배열, 조건부 항목을 전달할 수 있습니다. 각 ListItem이 만드는 `li`는 최종 DOM에서 `ul`의 바로 아래에 놓습니다.
슬롯에는 배지나 아이콘 같은 표시 요소를 넣습니다. 장식 아이콘은 `aria-hidden`으로 숨깁니다.

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `children` | `string` | 비어 있지 않은 주 글자입니다. |
| `description` | `string` | 보조 설명입니다. |
| `leading` | `ReactNode` | 글자 앞의 선택적 표시 요소입니다. |
| `trailing` | `ReactNode` | 글자 뒤의 선택적 표시 요소입니다. |

## Playground

글자 한 줄과 설명 및 앞뒤 요소를 갖춘 줄을 확인할 수 있습니다.
