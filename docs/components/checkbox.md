---
navigation: component
---
# Checkbox

## 선택

### 언제 쓰나

- 항목을 하나씩 선택하거나 해제할 때 씁니다.

### 쓰지 않는 경우

- 설정을 즉시 켜고 끌 때는 [Switch](./switch.md)를 씁니다.

## Basic usage

```tsx
import { Checkbox } from '@canon/react'

<Checkbox name="terms" value="accepted" required>Accept the terms</Checkbox>
```

## Props

[컴포넌트 목록](./README.md#implementation-coverage-matrix)에서 공개 props를 확인합니다.

- `children`은 보이는 label이며 비어 있지 않은 텍스트여야 합니다.
- `invalid`에는 사용자가 해결할 수 있는 `errorMessage`가 필요합니다.
- `checked`와 `defaultChecked`는 함께 쓸 수 없습니다. `readOnly`가 아닌 controlled `checked`에는 `onCheckedChange`가 필요합니다.
- form 안에서 선택되면 `name=value`를 제출합니다. `value`를 생략하면 native 기본값 `on`입니다.
- `indeterminate`는 세 번째 form value가 아닙니다. `onCheckedChange`가 전달한 값으로 하위 항목을 갱신하고 `indeterminate`를 해제합니다.
