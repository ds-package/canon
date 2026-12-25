---
verified: 2026-12-25
navigation: component
---
# ComboBox

검색어를 입력해 목록에서 항목 하나를 고릅니다.

## 선택

### 언제 쓰나

- 입력으로 후보를 좁혀 정해진 값을 선택할 때 씁니다.

### 쓰지 않는 경우

- 검색이 필요 없는 고정 목록에는 Select를, 명령을 실행하는 목록에는 [Menu](./menu.md)를 씁니다.

## Basic usage

```tsx
import { ComboBox, SelectItem } from '@canon/react'

<ComboBox emptyMessage="검색 결과가 없습니다." label="과일" name="fruit">
  <SelectItem id="apple">사과</SelectItem>
  <SelectItem id="pear">배</SelectItem>
</ComboBox>
```

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `children` | `SelectItem 하나 또는 배열` | 고유한 문자열 `id`로 항목을 식별합니다. |
| `label` | `string` | 비어 있지 않은 화면 레이블입니다. |
| `description` | `ReactNode` | 입력 조건이나 선택 방법을 설명합니다. |
| `errorMessage` | `ReactNode` | `invalid`가 참이면 필수입니다. |
| `disabled` | `boolean` | 입력과 선택을 막습니다. |
| `required` | `boolean` | 폼에 항목 선택이 필요함을 표시합니다. |
| `invalid` | `boolean` | 입력에 오류 상태와 오류 메시지를 연결합니다. |
| `name` | `string` | 선택한 항목의 `id`를 이 이름으로 제출합니다. |
| `emptyMessage` | `string` | 검색 결과가 없을 때 보여 주는 비어 있지 않은 문구입니다. |
| `placeholder` | `string` | 입력 전에 보이는 검색 예시입니다. |
| `value` | `string \| null` | 제어 중인 항목의 `id`입니다. `onValueChange`가 필요합니다. |
| `defaultValue` | `string \| null` | 초기 선택 항목의 `id`입니다. 기본값은 미선택입니다. |
| `onValueChange` | `(value: string \| null) => void` | 고른 항목의 `id` 또는 선택 해제 시 `null`을 전달합니다. |

## Playground

입력을 시작하거나 화살표 버튼을 누르면 목록이 열립니다. 검색 결과가 없으면 `emptyMessage`를 표시합니다. 입력으로 후보를 좁히고 방향키와 Enter로 고릅니다. Escape로 목록을 닫습니다. 검색어 자체는 선택 값으로 제출되지 않습니다.
