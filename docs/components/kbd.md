---
navigation: component
---
# Kbd

사용자가 누르는 키를 표시합니다.

## 선택

### 언제 쓰나

- 키보드 단축키나 한 개의 키를 안내할 때 씁니다.

### 쓰지 않는 경우

- 실행할 명령이나 코드 조각을 적을 때는 [Code](./code.md)를 씁니다.

## Basic usage

```tsx
import { Kbd, Text } from '@canon/react'

<Text as="p"><Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>를 누르세요.</Text>
```

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `children` | `ReactNode` | 표시할 키 하나입니다. 키 조합은 키마다 Kbd를 쓰고 사이에 `+`를 텍스트로 적습니다. |

구분자는 문장의 글자라서 보조 기술이 키 이름과 함께 순서대로 읽습니다.

## Playground

한 개의 키와 키 조합을 확인할 수 있습니다.
