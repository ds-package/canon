---
navigation: component
---
# TextArea

## 선택

### 언제 쓰나

- 여러 줄 텍스트를 입력할 때 씁니다.

## Basic usage

```tsx
import { TextArea } from '@canon/react'

<TextArea label="Message" name="message" rows={4} required />
```

## Props

[컴포넌트 목록](./README.md#implementation-coverage-matrix)에서 공개 props를 확인합니다.

- `rows`는 처음 보이는 줄 수만 정하고 입력 길이를 제한하지 않습니다. 양의 정수이며 기본값은 `4`입니다.
- `label`은 필수입니다. `placeholder`로 대신하지 않습니다. `labelHidden`은 화면에서만 숨기고 접근 가능한 이름으로 남깁니다.
- `resize`는 사용자가 끌어서 높이를 바꿀 수 있는지 정합니다. 기본값은 `vertical`이고, 화면이 높이를 정하면 `none`을 씁니다.
- `invalid`에는 비어 있지 않은 `errorMessage`가 필요합니다.
- `value`와 `defaultValue`는 함께 쓸 수 없습니다. `readOnly`가 아닌 controlled `value`에는 `onValueChange`가 필요합니다.
- `disabled`는 입력과 form 제출을 막고, `readOnly`는 focus와 form 제출을 유지합니다.
- 자동 높이, 글자 수 표시, rich text와 Markdown 편집은 지원하지 않습니다.
