---
navigation: component
---
# NumberField

## 선택

### 언제 쓰나

- 숫자를 입력할 때 씁니다.

### 쓰지 않는 경우

- 텍스트를 입력할 때는 [TextField](./text-field.md)를 씁니다.

## Basic usage

```tsx
import { NumberField } from '@canon/react'

<NumberField
  label="Budget"
  name="budget"
  minValue={0}
  maxValue={10000}
  step={100}
  formatOptions={{ style: 'currency', currency: 'USD' }}
/>
```

## Props

[컴포넌트 목록](./README.md#implementation-coverage-matrix)에서 공개 props를 확인합니다.

- 빈 값은 `0`이 아니라 `null`입니다.
- `step`은 양의 유한한 숫자, `minValue`와 `maxValue`는 유한한 숫자이고 `minValue`가 `maxValue`보다 크면 안 됩니다. 값은 유한한 숫자나 `null`이어야 합니다.
- blur나 Enter로 확정하면 값이 범위 안으로 제한되고 `step` 단위에 맞춰집니다. 증감 버튼과 ArrowUp·ArrowDown도 같은 `step`을 씁니다.
- 통화·단위·백분율은 문자열을 붙이지 않고 `formatOptions`로 표시합니다. form에는 숫자 값이 제출됩니다.
- `minValue`, `maxValue`, `step`의 제품 의미를 확인하지 못하면 값을 임의로 정하지 않습니다.
- `invalid`에는 비어 있지 않은 `errorMessage`가 필요하고, `readOnly`가 아닌 controlled `value`에는 `onValueChange`가 필요합니다.
