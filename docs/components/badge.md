---
verified: 2026-12-24
navigation: component
---
# Badge

대상 옆에 짧은 상태나 개수를 표시합니다.

## 선택

### 언제 쓰나

- 대상의 상태를 짧은 텍스트로 표시하거나 읽지 않은 항목의 수를 붙일 때 씁니다.

### 쓰지 않는 경우

- 작업 진행 중에는 [Spinner](./spinner.md)를 쓰고, 동작 결과나 지속 안내에는 [ToastProvider](./toast-provider.md) 또는 [Banner](./banner.md)를 씁니다.

## Basic usage

```tsx
import { Badge } from '@canon/react'

<Badge tone="positive">완료</Badge>
<Badge variant="outline" aria-label="읽지 않은 메시지 3개">3</Badge>
```

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `children` | `ReactNode` | 화면에 표시할 상태나 개수입니다. 상태는 색과 함께 텍스트로 전달합니다. |
| `tone` | `StatusTone` | 기본값은 `neutral`입니다. informative, positive, notice, negative를 고를 수 있습니다. |
| `variant` | `'subtle' \| 'outline'` | 기본값은 subtle입니다. outline은 배경 없이 테두리로 표시합니다. |
| `aria-label` | `string` | 숫자만 표시할 때 무엇을 센 숫자인지 포함한 이름을 지정합니다. |

## Playground

Playground에서 다섯 tone과 두 variant, 읽지 않은 메시지 수를 확인할 수 있습니다.
