---
navigation: component
---
# Table

여러 행의 데이터를 공통 열로 비교할 수 있도록 표시합니다.

## 선택

### 언제 쓰나

- 이름, 건수, 상태처럼 같은 항목을 행마다 비교할 때 씁니다.

### 쓰지 않는 경우

- 각 항목을 한 줄씩 읽고 공통 열로 비교할 필요가 없으면 [ListItem](./list-item.md)을 씁니다.
- 표시할 내용이 없고 다음 행동을 안내할 때는 [EmptyState](./empty-state.md)를 씁니다.

## Basic usage

```tsx
import { Table } from '@canon/react'

<Table
  caption="주간 보고서"
  columns={[
    { id: 'title', label: '제목', rowHeader: true },
    { id: 'views', label: '조회 수', align: 'end' },
  ]}
  rows={[
    { id: 'december', cells: ['12월 요약', '128'] },
    { id: 'november', cells: ['11월 요약', '64'] },
  ]}
/>
```

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `caption` | `string` | 표 위에 표시하는 비어 있지 않은 제목입니다. 스크롤 영역 이름으로도 씁니다. |
| `columns` | `readonly { id: string; label: string; align?: 'start' \| 'end'; rowHeader?: boolean }[]` | 열의 순서, 고유 id, 머리말, 정렬을 지정합니다. 기본 정렬은 `start`입니다. 숫자에는 `end`를 지정할 수 있습니다. 행을 식별하는 열에는 `rowHeader: true`를 지정합니다. |
| `rows` | `readonly { id: string; cells: readonly ReactNode[] }[]` | 행의 고유 id와 열 순서에 맞춘 셀을 지정합니다. 행마다 열 수와 같은 수의 셀을 둡니다. |

열 머리말에는 `scope="col"`을 사용합니다. 행 머리말 열의 본문 칸에는 `th scope="row"`를 사용합니다.
칸은 줄바꿈하지 않으며, 너비가 부족하면 표 영역 안에서 가로로 스크롤합니다.
Tab으로 이름이 있는 스크롤 영역에 들어가 방향키로 스크롤할 수 있습니다.
표가 영역 안에 모두 들어갈 때도 스크롤 영역은 Tab 순서에 포함됩니다.
정렬 순서와 페이지 이동이 필요하면 데이터를 표에 전달하는 쪽에서 처리합니다.

## Playground

글자와 숫자의 정렬을 확인하고 화면을 좁혀 가로 스크롤을 확인합니다.
