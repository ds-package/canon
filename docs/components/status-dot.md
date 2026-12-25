---
navigation: component
---
# StatusDot

상태를 작은 점으로 표시합니다.

## 선택

### 언제 쓰나

- 옆에 상태 설명이 있거나 점에 보조 기술용 이름을 붙일 수 있을 때 씁니다.

### 쓰지 않는 경우

- 상태 이름이나 개수까지 하나의 표시로 묶을 때는 [Badge](./badge.md)를 씁니다.

- 옆 글자나 문맥 없이 점만 두지 않습니다.

## Basic usage

```tsx
import { StatusDot } from '@canon/react'

<><StatusDot tone="positive" aria-hidden /> 연결됨</>
<p>확인이 필요한 항목에는 <StatusDot tone="notice" aria-label="확인 필요" /> 표시가 나타납니다.</p>
```

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `tone` | `StatusTone` | 기본값은 neutral입니다. informative, positive, notice, negative를 고를 수 있습니다. |
| `aria-label` | `string` | 점 자체에 보조 기술로 읽을 상태 이름을 지정합니다. 화면에서도 상태를 알 수 있게 문맥을 제공합니다. |
| `aria-hidden` | `boolean` | 옆 글자가 같은 상태를 설명할 때 true로 지정합니다. aria-label과 함께 쓸 수 없습니다. |

## Playground

다섯 tone과 장식용 점, 접근 가능한 이름을 가진 점을 확인할 수 있습니다.
