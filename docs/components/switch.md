---
navigation: component
---
# Switch

## 선택

### 언제 쓰나

- 설정을 즉시 켜고 끌 때 씁니다.

### 쓰지 않는 경우

- 양식에서 항목을 각각 선택할 때는 [Checkbox](./checkbox.md)를 씁니다.

## Basic usage

```tsx
import { Switch } from '@canon/react'

<Switch name="notifications" value="enabled">Notifications</Switch>
```

## Props

[컴포넌트 목록](./README.md#implementation-coverage-matrix)에서 공개 props를 확인합니다.

- `children`은 보이는 label이며 비어 있지 않은 텍스트여야 합니다.
- `checked`와 `defaultChecked`는 함께 쓸 수 없습니다. `readOnly`가 아닌 controlled `checked`에는 `onCheckedChange`가 필요합니다.
- `readOnly`는 현재 값을 보여주지만 변경을 허용하지 않을 때만 씁니다.
- `description`에는 상태 이름을 반복하지 않고 켰을 때 달라지는 결과를 씁니다.
- form 안에서 켜지면 `name=value`를 제출합니다. `value`를 생략하면 native 기본값 `on`입니다.
