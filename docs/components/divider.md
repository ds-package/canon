---
verified: 2026-12-24
navigation: component
---
# Divider

가로나 세로 선으로 콘텐츠를 구분합니다.

## 선택

### 언제 쓰나

- 붙어 있는 두 영역의 경계에 선이 필요할 때 씁니다.

### 쓰지 않는 경우

- 사이의 간격만 정할 때는 [Stack](./stack.md)을 씁니다.

## Basic usage

```tsx
import { Divider, Stack } from '@canon/react'

<Divider />
<Stack direction="horizontal" gap="150">
  <span>기본 정보</span>
  <Divider orientation="vertical" aria-hidden />
  <span>상세 정보</span>
</Stack>
```

의미 있는 경계는 `separator` 역할과 방향을 전달합니다. 제목이나 문서 구조에서 이미 경계가 드러나면 장식으로 숨깁니다.
세로 Divider는 가로로 배열한 flex 또는 grid 컨테이너 안에서 높이를 채웁니다. 일반 블록 배치에서는 높이가 없어 보이지 않습니다.

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `orientation` | `'horizontal' \| 'vertical'` | 기본값은 `horizontal`입니다. 세로 선은 가로로 배열한 컨테이너에서 높이를 채웁니다. |
| `aria-hidden` | `boolean` | 기본값은 `false`입니다. `true`면 장식으로 처리합니다. |

## Playground

가로로 놓은 구분선과 나란한 콘텐츠 사이의 세로 선을 확인할 수 있습니다.
