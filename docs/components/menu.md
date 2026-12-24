---
navigation: component
---
# Menu

Menu는 버튼에서 열리는 명령 목록입니다. MenuItem은 목록에서 실행할 명령 하나를 나타냅니다.

## 선택

### 언제 쓰나

- 더보기처럼 관련 명령을 한 버튼으로 열어 실행할 때 씁니다.

### 쓰지 않는 경우

- 검색 입력과 보조 버튼이 있으면 [Popover](./popover.md)를 씁니다.
- 정해진 선택지 중 하나를 골라 값으로 저장할 때는 Select를 씁니다.

## Basic usage

```tsx
import { Button, Menu, MenuItem } from '@canon/react'

<Menu trigger={<Button>문서 작업</Button>}>
  <MenuItem id="duplicate" onPress={duplicate}>복제</MenuItem>
  <MenuItem id="archive" onPress={archive}>보관</MenuItem>
</Menu>
```

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `trigger` | button element | 필수입니다. native button, Canon Button, IconButton 원본만 받습니다. |
| `children` | MenuItem 또는 MenuItem 배열 | 명령 목록입니다. |
| `open`, `onOpenChange` | `boolean`, `(open: boolean) => void` | 부모가 열림을 관리하면 함께 전달합니다. |
| `defaultOpen` | `boolean` | 초기 열림 상태입니다. 기본값은 `false`이며 `open`과 함께 쓰지 않습니다. |

### MenuItem

| Prop | 타입 | 의미 |
| --- | --- | --- |
| `id` | `string` | 필수입니다. 목록 안에서 고유한 값을 씁니다. |
| `children` | `string` | 비어 있지 않은 명령 이름입니다. |
| `disabled` | `boolean` | 명령 실행을 막습니다. |
| `onPress` | `() => void` | 명령을 실행할 때 호출합니다. |

## Usage guidelines

- 위·아래 방향키와 Home·End로 이동합니다. Enter 또는 Space로 명령을 실행합니다.
- Escape 또는 목록 바깥 클릭으로 닫을 수 있습니다. Escape로 닫으면 포커스가 트리거로 돌아갑니다.

## Playground

아래 미리보기에서 버튼을 조작하고 Light, Dark 테마를 바꿀 수 있습니다.
