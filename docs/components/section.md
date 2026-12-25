---
verified: 2026-12-25
navigation: component
---
# Section

제목과 설명, 내용을 페이지 구획으로 묶습니다.

## 선택

### 언제 쓰나

- 페이지 안의 독립된 내용을 보이는 제목과 한 구획으로 묶을 때 씁니다.

### 쓰지 않는 경우

- 내용을 표면에 묶을 때는 [Card](./card.md)를 씁니다. 접어서 보이는 양을 조절할 때는 [Accordion](./accordion.md)을 씁니다.

## Basic usage

```tsx
import { Section } from '@canon/react'

<Section title="보고서" level={2} description="이번 주에 공유한 자료입니다.">보고서 목록</Section>
```

제목이 있으면 HTML `section`의 이름으로 연결됩니다. 보이는 제목을 생략할 때는 `aria-label`을 지정합니다. 이름을 둘 다 생략하면 렌더링 시 오류가 발생합니다.

보이는 제목과 설명 없이 `action`만 지정하면 동작은 머리말의 왼쪽에 놓입니다.

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `children` | `ReactNode` | 구획의 본문입니다. |
| `title` | `string` | 구획의 이름이 되는 보이는 제목입니다. 제목 크기는 Heading의 `20`으로 고정합니다. |
| `description` | `string` | 제목 아래 보조 설명입니다. |
| `level` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | 필수입니다. [Heading](./heading.md)과 같은 제목 수준을 씁니다. |
| `action` | `ReactNode` | 제목 옆에 둘 동작입니다. |
| `gap` | `StackProps['gap']` | 기본값은 `100`입니다. [Stack](./stack.md)과 같은 간격 단계로 머리말과 본문을 띄웁니다. |
| `aria-label` | `string` | 보이는 제목이 없을 때 구획의 이름으로 필수입니다. |

## Playground

예제에서 배치와 구성 요소를 확인할 수 있습니다.
