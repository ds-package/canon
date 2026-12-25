---
verified: 2026-12-25
navigation: component
---
# Tag

분류나 선택한 값을 표시합니다.

## 선택

### 언제 쓰나

- 주제 분류나 적용된 필터 값을 표시할 때 씁니다.

### 쓰지 않는 경우

- 대상의 상태나 개수는 [Badge](./badge.md), 동작을 실행하는 독립 컨트롤은 [Button](./button.md)을 씁니다.

## Basic usage

```tsx
import { Tag } from '@canon/react'

<Tag>디자인</Tag>
<Tag variant="outline" dismissLabel="문서 필터 지우기" onDismiss={clearFilter}>문서</Tag>
```

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `children` | `string` | 보이는 분류 또는 값입니다. 비어 있을 수 없습니다. |
| `tone` | `StatusTone` | 기본값은 `neutral`입니다. `informative`, `positive`, `notice`, `negative`를 쓸 수 있습니다. |
| `variant` | `'subtle' \| 'outline'` | 기본값은 `subtle`입니다. |
| `onDismiss` | `() => void` | 지우기를 요청합니다. 호출하는 쪽에서 값을 제거하고 다음 포커스 위치를 정합니다. |
| `dismissLabel` | `string` | 지울 값과 동작을 포함한 이름입니다. `onDismiss`와 함께 지정합니다. |

## Playground

두 variant의 tone과 지우기 버튼을 확인할 수 있습니다. 버튼에 포커스를 두고 Enter나 Space로 지웁니다.
