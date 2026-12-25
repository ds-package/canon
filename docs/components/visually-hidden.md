---
navigation: component
---
# VisuallyHidden

화면 배치에서 글자를 숨기고 보조 기술에 남깁니다.

## 선택

### 언제 쓰나

- 보이는 숫자나 기호만으로 뜻을 알기 어려울 때 보조 기술에 설명을 덧붙입니다.

### 쓰지 않는 경우

- 모든 사용자에게 필요한 설명은 [Text](./text.md)로 표시합니다.

## Basic usage

```tsx
import { VisuallyHidden } from '@canon/react'

<>
  <span aria-hidden="true">+3</span>
  <VisuallyHidden>외 3명</VisuallyHidden>
</>
```

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `children` | `ReactNode` | 글자나 인라인 텍스트를 넣습니다. 포커스를 받는 요소는 넣지 않습니다. |

## Playground

Playground에서 라이트·다크 테마로 확인할 수 있습니다.
