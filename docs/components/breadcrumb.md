---
verified: 2026-12-24
navigation: component
---
# Breadcrumb

현재 페이지까지 이어지는 상위 경로를 표시합니다.

## 선택

### 언제 쓰나

- 계층형 사이트에서 현재 위치를 보여 주고 상위 페이지로 돌아갈 수 있게 할 때 씁니다.

### 쓰지 않는 경우

- 문장 안에서 관련 위치 하나로 안내할 때는 [Link](./link.md)를 씁니다.

## Basic usage

```tsx
import { Breadcrumb } from '@canon/react'

<Breadcrumb
  aria-label="현재 경로"
  items={[{ href: "/docs", label: "문서" }]}
  current="사용 가이드"
/>
```

상위 항목을 바깥에서 안쪽 순서로 넘깁니다. 각 상위 항목은 Link를 쓰고 마지막 항목은 현재 페이지로 읽힙니다.
상위 페이지가 없으면 빈 배열을 넘깁니다. 신뢰할 수 없는 URL은 전달하기 전에 검증합니다.

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `items` | `readonly { href: string; label: string }[]` | 필수입니다. 현재 페이지에 이르는 상위 경로입니다. |
| `current` | `string` | 필수입니다. 현재 페이지의 표시 이름입니다. |
| `aria-label` | `string` | 필수입니다. 서비스 언어로 내비게이션의 목적을 설명합니다. |

## Playground

두 상위 링크와 현재 위치가 있는 경로를 확인할 수 있습니다.
