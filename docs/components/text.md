---
verified: 2026-12-24
navigation: component
---
# Text

본문의 글자 단계와 강조를 적용합니다.

## 선택

### 언제 쓰나

- 본문이나 보조 설명을 표시할 때 씁니다.

### 쓰지 않는 경우

- 문서의 제목 계층을 표시할 때는 [Heading](./heading.md)을 씁니다.

## Basic usage

```tsx
import { Text } from '@canon/react'

<Text as="p" size={14} color="low">다음 저장부터 적용됩니다.</Text>
```

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `children` | `ReactNode` | 표시할 본문입니다. |
| `as` | `'span' \| 'p'` | 기본값은 span입니다. 문단에는 p를 씁니다. |
| `size` | `13 \| 14 \| 16 \| 18` | 기본값은 16입니다. Body 스타일 단계를 고릅니다. |
| `color` | `'default' \| 'low'` | 기본값은 default입니다. 일반 Canon 표면에서는 보조 설명에 low를 씁니다. |
| `weight` | `'regular' \| 'semibold'` | 기본값은 regular입니다. semibold는 같은 크기의 Body SemiBold 스타일을 씁니다. |

## Playground

각 Body 크기의 기본 굵기와 SemiBold, default와 low를 확인할 수 있습니다.
