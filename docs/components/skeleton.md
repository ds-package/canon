---
verified: 2026-12-24
navigation: component
---
# Skeleton

콘텐츠를 불러오는 동안 자리를 표시합니다.

## 선택

### 언제 쓰나

- 불러올 콘텐츠의 모양과 배치를 미리 알 수 있을 때 씁니다.

### 쓰지 않는 경우

- 배치를 알 수 없거나 저장처럼 작업이 진행 중임을 알려야 할 때는 [Spinner](./spinner.md)를 씁니다.

## Basic usage

```tsx
import { Skeleton } from '@canon/react'

<Skeleton />
<Skeleton shape="rectangle" />
<Skeleton shape="circle" />
```

Skeleton은 보조 기술에서 숨깁니다. 불러오는 동안 교체할 영역에 `aria-busy`를 설정합니다. 진행 상태를 알려야 하면 사용하는 쪽에서 영역 바깥의 `role="status"`에 안내 문구를 제공합니다.
글자 줄과 사각형은 부모 너비를 따릅니다. 시스템에서 모션 감소를 요청하면 애니메이션을 멈춥니다.

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `shape` | `'text' \| 'rectangle' \| 'circle'` | 기본값은 `text`입니다. 콘텐츠에 맞는 자리 모양을 지정합니다. |

## Playground

글자 줄, 사각형, 원의 표시를 확인할 수 있습니다.
