---
navigation: component
---
# Code

문장 속 코드 조각을 표시합니다.

## 선택

### 언제 쓰나

- 명령, 식별자, 짧은 코드 조각을 문장 안에 표시할 때 씁니다.

### 쓰지 않는 경우

- 여러 줄 코드나 구문 강조가 필요한 예제는 코드 블록으로 표시합니다.

## Basic usage

```tsx
import { Code, Text } from '@canon/react'

<Text as="p"><Code>pnpm check</Code>를 실행하세요.</Text>
```

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `children` | `ReactNode` | 문장 안에 표시할 한 줄 코드 조각입니다. |

## Playground

문장 안의 명령을 확인할 수 있습니다.
