---
verified: 2026-12-24
navigation: component
---
# Accordion

제목을 눌러 같은 페이지의 구역을 접거나 펼칩니다.

## 선택

### 언제 쓰나

- 자주 묻는 질문처럼 여러 제목을 먼저 훑은 뒤 필요한 구역을 펼쳐 읽을 때 씁니다.

### 쓰지 않는 경우

- 같은 자리에서 화면이나 내용 패널을 바꿀 때는 [Tabs](./tabs.md)를 씁니다.

## Basic usage

```tsx
import { Accordion, AccordionItem } from '@canon/react'

<Accordion defaultValue="shipping">
  <AccordionItem id="shipping" title="배송" level={3}>배송은 영업일 기준 3일 걸립니다.</AccordionItem>
  <AccordionItem id="returns" title="반품" level={3}>주문 내역에서 반품을 신청할 수 있습니다.</AccordionItem>
</Accordion>
```

한 번에 하나만 펼칩니다. 펼친 제목을 다시 누르면 닫힙니다. 제목 버튼은 Enter와 Space로 조작하며, 접힌 구역은 탭 순서와 보조 기술에서 빠집니다.
`level`은 문서 제목의 계층에 맞춰 지정합니다. 시스템에서 모션 감소를 요청하면 높이 전환을 멈춥니다.

## Props

### Accordion

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `children` | `ReactNode` | 필수입니다. `AccordionItem`을 배치합니다. |
| `defaultValue` | `string` | 처음 펼칠 `AccordionItem`의 `id`입니다. 생략하면 모두 접힙니다. |

### AccordionItem

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `id` | `string` | 필수입니다. Accordion 안에서 고유하며 공백 없이 씁니다. |
| `title` | `string` | 필수입니다. 제목과 버튼 이름으로 표시합니다. |
| `level` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | 필수입니다. 제목 요소를 `h1`부터 `h6`까지 지정합니다. |
| `children` | `ReactNode` | 필수입니다. 펼쳤을 때 표시하는 내용입니다. |

## Playground

펼친 구역과 접힌 구역을 각각 확인하고 제목 버튼을 눌러 전환할 수 있습니다.
