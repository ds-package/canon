---
verified: 2026-12-24
navigation: component
---
# Heading

문서의 제목 계층과 시각 크기를 지정합니다.

## 선택

### 언제 쓰나

- 페이지나 섹션의 제목을 표시할 때 씁니다.

### 쓰지 않는 경우

- 문서의 제목 계층에 속하지 않는 본문은 [Text](./text.md)를 씁니다.

## Basic usage

```tsx
import { Heading } from '@canon/react'

<section aria-labelledby="recent-reports">
  <Heading id="recent-reports" level={2} size={30}>최근 보고서</Heading>
</section>
```

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `children` | `ReactNode` | 표시할 제목입니다. |
| `level` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | 필수입니다. 문서 구조에 맞춰 h1부터 h6까지 고릅니다. |
| `size` | `20 \| 24 \| 30 \| 36` | 필수입니다. 시각 크기는 제목 레벨과 독립적으로 고릅니다. |
| `id` | `string` | 영역에 이름을 붙일 때 영역의 `aria-labelledby`에서 참조할 제목의 DOM id입니다. |

## Playground

시각 크기 네 단계와 제목 레벨 선택을 확인할 수 있습니다.
