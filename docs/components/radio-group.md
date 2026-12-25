---
navigation: component
---
# RadioGroup

## 선택

### 언제 쓰나

- 여러 선택지 중 하나를 고를 때 씁니다.

### 쓰지 않는 경우

- 여러 항목을 각각 선택할 때는 [Checkbox](./checkbox.md)를 씁니다.

## Basic usage

```tsx
import { RadioGroup, RadioOption } from '@canon/react'

<RadioGroup label="Plan" name="plan" defaultValue="free">
  <RadioOption value="free">Free</RadioOption>
  <RadioOption value="pro">Pro</RadioOption>
</RadioGroup>
```

## Props

[컴포넌트 목록](./README.md#implementation-coverage-matrix)에서 공개 props를 확인합니다.

- 자식은 `RadioOption`만 받고, 하나 이상이어야 하며 `value`가 겹치면 안 됩니다.
- `label`은 보이는 group 이름이며 비어 있으면 안 됩니다.
- `invalid`에는 비어 있지 않은 `errorMessage`가 필요합니다.
- `value`와 `defaultValue`는 함께 쓸 수 없습니다. `readOnly`가 아닌 controlled `value`에는 `onValueChange`가 필요합니다.
- 사용자가 선택을 해제할 수 없으므로 `onValueChange`는 `null`을 전달하지 않습니다.
- `orientation`은 배치와 방향키 탐색 방향을 함께 정하며 기본값은 `vertical`입니다.
- form 안에서는 선택된 option의 `value`가 group의 `name`으로 제출됩니다.
