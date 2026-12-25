---
verified: 2026-12-25
navigation: component
---
# Stepper

순서가 있는 절차에서 현재 단계를 표시합니다.

## 선택

### 언제 쓰나

- 주문이나 가입 과정에서 이미 지난 단계와 현재 위치, 남은 단계를 보여 줄 때 씁니다.

### 쓰지 않는 경우

- 사용자가 패널을 바꿀 때는 [Tabs](./tabs.md), 페이지 계층을 따라 이동할 때는 [Breadcrumb](./breadcrumb.md)을 씁니다.

## Basic usage

```tsx
import { Stepper } from '@canon/react'

<Stepper completeLabel="완료" label="주문 단계" items={['장바구니', '배송', '결제']} current="배송" />
```

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `label` | `string` | 화면에 보이는 단계 목록의 이름입니다. |
| `items` | `readonly string[]` | 빈 문자열이나 중복 이름 없이 순서대로 지정합니다. |
| `completeLabel` | `string` | 완료한 단계의 이름 뒤에 보조 기술이 읽는 비어 있지 않은 문구입니다. |
| `current` | `string` | 현재 단계의 이름입니다. `items`의 항목 하나와 일치해야 합니다. |

## Playground

현재 단계에는 `aria-current="step"`을 지정합니다. 단계 표시는 목록이며, 단계 이동 버튼은 절차를 구현하는 쪽에서 제공합니다.
