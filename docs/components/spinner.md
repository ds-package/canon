---
verified: 2026-12-24
navigation: component
---
# Spinner

완료 시점을 알 수 없는 작업이 진행 중임을 표시합니다.

## 선택

### 언제 쓰나

- 저장이나 불러오기가 진행 중이고 남은 양을 알 수 없을 때 씁니다.

### 쓰지 않는 경우

- 대상의 상태는 [Badge](./badge.md), 완료 직후의 결과는 [ToastProvider](./toast-provider.md), 계속 남는 안내는 [Banner](./banner.md)를 씁니다.

## Basic usage

```tsx
import { Spinner } from '@canon/react'

<Spinner aria-label="파일을 불러오는 중" />

<span><Spinner aria-hidden /> 파일을 불러오는 중</span>
```

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `size` | `'sm' \| 'md' \| 'lg'` | 기본값은 md입니다. |
| `aria-label` | `string` | 단독으로 표시할 때 비어 있지 않은 이름이 필수입니다. |
| `aria-hidden` | `true \| false` | 주변 텍스트가 진행 중임을 설명하면 true로 숨깁니다. |

## Playground

Playground에서 세 크기를 확인할 수 있습니다.
Spinner는 Button의 로딩 표시와 같은 속도로 회전합니다.
기기에서 모션 감소를 선택하면 정적인 링으로 진행 중 상태를 표시합니다.
