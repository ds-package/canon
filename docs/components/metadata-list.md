---
navigation: component
---
# MetadataList

이름과 값의 쌍을 목록으로 표시합니다.

## 선택

### 언제 쓰나

- 문서 형식이나 언어처럼 항목의 속성 이름과 값을 함께 보여 줄 때 씁니다.

### 쓰지 않는 경우

- 입력에 이름을 연결할 때는 [Field](./field.md)를 씁니다.
- 속성 쌍 대신 항목 하나를 목록의 한 줄로 보여 줄 때는 [ListItem](./list-item.md)을 씁니다.
- 줄 전체를 눌러 이동해야 하는 경우에는 동작이 있는 목록 항목을 사용합니다.

## Basic usage

```tsx
import { MetadataList, MetadataListItem } from '@canon/react'

<MetadataList direction="horizontal">
  <MetadataListItem label="형식">PDF</MetadataListItem>
  <MetadataListItem label="언어">한국어</MetadataListItem>
</MetadataList>
```

`MetadataListItem`을 목록 바로 아래에 배치합니다.
각 이름은 `dt`, 값은 바로 뒤의 `dd`로 렌더합니다.

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `children` | ReactNode | 필수입니다. 목록에는 `MetadataListItem`을 넣고, 각 항목에는 값을 넣습니다. |
| `direction` | `'vertical' \| 'horizontal'` | 기본값은 `vertical`입니다. 항목 안에서 이름과 값을 위아래 또는 좌우로 배치합니다. |
| `gap` | `StackProps['gap']` | 기본값은 `100`입니다. Stack과 같은 간격 단계를 사용합니다. |
| `label` | string | `MetadataListItem`에서 필수입니다. 비어 있지 않은 이름을 지정합니다. |

## Playground

가로와 세로 배치에서 이름과 값의 순서를 비교할 수 있습니다.
