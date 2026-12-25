---
navigation: component
---
# Tooltip

Tooltip은 버튼에 짧은 설명을 연결합니다. 버튼에는 자체 접근 가능한 이름을 줍니다.

## 선택

### 언제 쓰나

- 버튼의 결과나 맥락을 한 문장으로 보충할 때 씁니다.

### 쓰지 않는 경우

- 내용 안에 링크나 버튼이 필요하면 [Popover](./popover.md)를 씁니다.

## Basic usage

```tsx
import { Button, Tooltip } from '@canon/react'

<Tooltip trigger={<Button>링크 복사</Button>}>
  클립보드에 복사합니다.
</Tooltip>
```

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `trigger` | button element | 필수입니다. native button, Canon Button, IconButton, ToggleButton을 받습니다. |
| `children` | `string` | 비어 있지 않은 설명입니다. |

## Usage guidelines

- 포인터를 올리거나 키보드로 포커스하면 설명이 열립니다.
- 비활성 버튼에서는 열리지 않습니다.
- 위치와 지연 시간은 지정할 수 없습니다.
- Escape로 닫을 수 있고, 설명을 보는 동안 포커스는 트리거에 남습니다.
- 설명은 보조 기술에 `aria-describedby`로 연결합니다. 중요한 안내는 화면에 보이는 텍스트로 둡니다.

## Playground

아래 미리보기에서 버튼을 조작하고 Light, Dark 테마를 바꿀 수 있습니다.
