---
navigation: component
---
# Thumbnail

목록이나 카드에서 콘텐츠 이미지를 작게 미리 보여 줍니다.

## 선택

### 언제 쓰나

- 목록이나 카드에 콘텐츠의 표지나 대표 이미지를 표시할 때 씁니다.

### 쓰지 않는 경우

- 사람이나 조직을 나타낼 때는 [Avatar](./avatar.md)를 씁니다.
- 큰 이미지나 영상의 비율을 예약할 때는 [AspectRatio](./aspect-ratio.md)를 씁니다.

## Basic usage

```tsx
import { Thumbnail } from '@canon/react'

<Thumbnail src="/cover.jpg" alt="연간 보고서 표지" ratio="4/3" />
```

장식용이면 `alt=""`를 명시합니다.
주소가 없거나 이미지를 불러오지 못하면 `fallback`을 표시합니다.
`fallback`을 생략하면 빈 틀을 표시합니다. 이때 `alt`는 보조 기술에서 읽힙니다.
장식용이면 대체 내용도 보조 기술에서 숨깁니다.

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `alt` | string | 필수입니다. 이미지의 대체 텍스트입니다. |
| `src` | string | 이미지 주소입니다. |
| `fallback` | string | 이미지가 없을 때 표시할 글자입니다. 생략하면 화면에 빈 틀을 표시합니다. |
| `size` | `'sm' \| 'md' \| 'lg'` | 기본값은 `md`입니다. 이미지 틀의 너비를 고릅니다. |
| `ratio` | `'1/1' \| '4/3' \| '16/9'` | 기본값은 `1/1`입니다. 이미지 틀의 가로세로 비율을 고릅니다. |

## Playground

작은 정사각형과 가로형 이미지의 크기를 비교하고 대체 내용을 확인할 수 있습니다.
