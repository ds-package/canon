---
verified: 2026-12-25
navigation: component
---
# AspectRatio

콘텐츠를 지정한 가로세로 비율에 담습니다.

## 선택

### 언제 쓰나

- 이미지나 영상의 표시 영역 또는 미디어 자리 표시의 비율을 고정할 때 씁니다.

### 쓰지 않는 경우

- 관련 콘텐츠를 하나의 표면으로 묶을 때는 [Card](./card.md)를 씁니다.

## Basic usage

```tsx
import { AspectRatio } from '@canon/react'

<AspectRatio ratio="16/9"><img src="/preview.jpg" alt="보고서 미리보기" /></AspectRatio>
```

직접 넣은 이미지와 영상은 비율을 유지하며 상자를 채웁니다. 상자를 벗어나는 부분은 잘립니다. 이미지의 대체 텍스트와 영상의 접근성은 자식 요소에서 설정합니다.

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `children` | `ReactNode` | 상자 안에 표시할 콘텐츠입니다. |
| `ratio` | `'1/1' \| '4/3' \| '3/2' \| '16/9' \| '3/4'` | 기본값은 `1/1`입니다. 정사각형, 가로 미리보기, 와이드 영상, 세로 미리보기에 맞춰 고릅니다. |

## Playground

예제에서 배치와 구성 요소를 확인할 수 있습니다.
