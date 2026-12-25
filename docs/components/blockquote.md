---
navigation: component
---
# Blockquote

인용문과 출처를 한 묶음으로 표시합니다.

## 선택

### 언제 쓰나

- 다른 글이나 발언에서 가져온 내용을 인용할 때 씁니다.

### 쓰지 않는 경우

- 직접 작성한 본문이나 보조 설명에는 [Text](./text.md)를 씁니다.

## Basic usage

```tsx
import { Blockquote } from '@canon/react'

<Blockquote source="제품 인터뷰"><p>한눈에 진행 상태를 알고 싶어요.</p></Blockquote>
```

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `children` | `ReactNode` | 인용문에 넣을 블록 콘텐츠입니다. |
| `source` | `string` | 선택 사항입니다. 인용문 뒤에 보이는 출처를 지정합니다. |

## Playground

인용문과 출처가 함께 표시되는 예와 출처를 생략한 예를 확인할 수 있습니다.
