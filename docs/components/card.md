---
verified: 2026-12-24
navigation: component
---
# Card

관련 콘텐츠를 하나의 표면에 묶습니다.

## 선택

### 언제 쓰나

- 요약이나 관련 자료처럼 함께 읽을 내용을 한 단위로 묶을 때 씁니다.

### 쓰지 않는 경우

- 표면 없이 요소 간격만 정할 때는 [Stack](./stack.md)을 씁니다.

## Basic usage

```tsx
import { Card, Heading, Stack, Text } from '@canon/react'

<Card variant="tinted">
  <Stack gap="050">
    <Heading level={2} size={20}>주간 보고서</Heading>
    <Text as="p" size={14}>이번 주에 공유한 자료입니다.</Text>
  </Stack>
</Card>
```

Card는 기본 의미 없는 `div`입니다. 내부 콘텐츠와 경계 사이 여백을 일정하게 유지하도록 `spacing/200`을 적용합니다. 콘텐츠 사이의 간격은 Stack으로 조절합니다.
옅은 Card에는 Link를 두지 않습니다. 기본 blue 브랜드에서 글자 대비가 light 4.46:1, dark 3.75:1로 4.5:1에 미치지 않습니다.

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `children` | `ReactNode` | 표면 안에 표시할 콘텐츠입니다. |
| `variant` | `'default' \| 'tinted'` | 기본값은 `default`입니다. 기본 표면이나 부드러운 배경색이 필요한 표면을 고릅니다. |

## Playground

기본 표면과 옅은 색을 입힌 표면을 확인할 수 있습니다.
