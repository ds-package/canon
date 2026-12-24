---
navigation: component
---
# Popover

Popover는 버튼 옆에 짧은 작업이나 보충 정보를 담는 패널을 엽니다.

## 선택

### 언제 쓰나

- 버튼 옆에서 짧은 설정을 바꾸거나 보충 정보를 확인할 때 씁니다.

### 쓰지 않는 경우

- 실행할 명령만 모으면 [Menu](./menu.md)를 씁니다.

## Basic usage

```tsx
import { Button, Checkbox, Popover } from '@canon/react'

<Popover trigger={<Button>공유 설정</Button>}>
  <Checkbox>링크를 가진 사람에게 공개</Checkbox>
</Popover>
```

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `trigger` | button element | 필수입니다. native button, Canon Button, IconButton 원본만 받습니다. |
| `children` | `ReactNode` | 패널의 내용입니다. |
| `aria-label` | `string` | 트리거 이름과 다른 패널 이름이 필요할 때 지정합니다. |
| `open`, `onOpenChange` | `boolean`, `(open: boolean) => void` | 부모가 열림을 관리하면 함께 전달합니다. |
| `defaultOpen` | `boolean` | 초기 열림 상태입니다. 기본값은 `false`이며 `open`과 함께 쓰지 않습니다. |

## Usage guidelines

- 패널은 이름이 있는 dialog로 열립니다. 기본 이름은 트리거에서 가져옵니다.
- 열려 있는 동안 Tab은 패널 안에서만 이동하고 보조 기술에는 패널 밖 요소가 숨겨집니다.
- Escape 또는 패널 바깥 클릭으로 닫으면 포커스가 트리거로 돌아갑니다.
- 검색 입력과 보조 버튼은 패널 안에서 목록과 별도 영역에 둡니다.

## Playground

아래 미리보기에서 버튼을 조작하고 Light, Dark 테마를 바꿀 수 있습니다.
