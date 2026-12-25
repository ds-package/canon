---
navigation: component
---
# SelectableCardGroup

SelectableCard를 묶고 단일 선택이나 다중 선택으로 동작하게 합니다.

## 선택

### 언제 쓰나

- 이름과 보조 설명이 있는 카드 선택지를 하나의 질문 아래에 묶을 때 씁니다.

### 쓰지 않는 경우

- 단순히 한 가지를 켜고 끌 때는 [SelectableCard](./selectable-card.md)를 단독으로 씁니다.
- 간단한 라디오 선택지를 보여 줄 때는 RadioGroup을 씁니다.

## Basic usage

```tsx
import { SelectableCard, SelectableCardGroup } from '@canon/react'

<SelectableCardGroup aria-label="요금제" selectionMode="single" defaultValue="basic">
  <SelectableCard value="basic" description="개인 작업 공간">기본</SelectableCard>
  <SelectableCard value="team" description="팀 작업 공간">팀</SelectableCard>
</SelectableCardGroup>
```

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `children` | `ReactNode` | 묶음 안에 배치할 SelectableCard입니다. 카드마다 묶음 안에서 고유한 `value`를 지정합니다. |
| `selectionMode` | `'single' \| 'multiple'` | 필수입니다. 라디오 또는 체크박스 묶음으로 동작합니다. |
| `aria-label`, `aria-labelledby` | `string` | 묶음 이름입니다. 보이는 이름이 있으면 해당 요소를 `aria-labelledby`로 연결합니다. 둘 다 생략하면 오류가 발생합니다. |
| `disabled` | `boolean` | 묶음의 모든 카드를 비활성화합니다. |
| `value`, `onValueChange` | 단일: `string \| null`, `(value: string) => void`. 다중: `string[]`, `(value: string[]) => void`. | 부모가 선택을 관리하면 함께 전달합니다. 단일 선택의 `null`은 미선택이고 사용자는 이미 선택한 카드를 눌러 해제할 수 없습니다. 다중 선택의 미선택 값은 빈 배열입니다. |
| `defaultValue` | 단일: `string`. 다중: `string[]`. | 첫 렌더의 선택을 지정합니다. `value`와 함께 사용하면 오류가 발생합니다. |

## Usage guidelines

- form 제출 값은 전달하지 않습니다. 선택 변경은 `onValueChange`로 받습니다.
- 단일 선택은 Tab으로 묶음에 들어가고 방향키로 카드 사이를 이동하며 선택합니다.
- 다중 선택은 Tab으로 활성 카드에 차례로 이동하고 Space로 각각 선택하거나 해제합니다.

## Playground

단일 선택과 다중 선택에서 키보드 탐색을 확인할 수 있습니다.
