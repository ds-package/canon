---
navigation: component
---
# Select

## 선택

### 언제 쓰나

- 정해진 목록에서 하나를 고를 때 씁니다.

### 쓰지 않는 경우

- 검색어를 입력해 선택지를 좁힐 때는 [ComboBox](./combo-box.md)를 씁니다.

## Basic usage

```tsx
import { Select, SelectItem } from '@canon/react'

<Select label="Fruit" name="fruit" defaultValue="apple">
  <SelectItem id="apple">Apple</SelectItem>
  <SelectItem id="banana">Banana</SelectItem>
</Select>
```

## Props

[컴포넌트 목록](./README.md#implementation-coverage-matrix)에서 공개 props를 확인합니다.

- Canon에는 read-only Select가 없습니다.
- `label`은 보이며 필수입니다. `placeholder`로 대신하지 않습니다.
- `invalid`에는 비어 있지 않은 `errorMessage`가 필요합니다.
- `value`와 `defaultValue`는 함께 쓸 수 없습니다. controlled `value`에는 `onValueChange`가 필요합니다.
- `onValueChange`는 선택한 `SelectItem`의 `id` 또는 `null`을 전달합니다. `name`이 있으면 그 `id`를 폼 값으로 제출합니다.
- `size`의 기본값은 `md`입니다.
