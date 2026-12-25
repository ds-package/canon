---
navigation: component
---
# ButtonGroup

관련 버튼을 한 줄에 붙입니다.

## 선택

### 언제 쓰나

- 관련 동작을 붙은 모양으로 한 줄에 배치할 때 씁니다.

### 쓰지 않는 경우

- 켜짐과 꺼짐 상태가 있는 버튼은 [ToggleButtonGroup](./toggle-button-group.md)으로 묶습니다.
- 버튼 사이에 일정한 간격이 필요하면 [Stack](./stack.md)을 씁니다.

## Basic usage

```tsx
import { ButtonGroup, Button } from '@canon/react'

<ButtonGroup aria-label="페이지 이동">
  <Button>이전</Button>
  <Button>다음</Button>
</ButtonGroup>
```

가로로만 배치하며 폭이 좁아져도 줄바꿈하지 않습니다.

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `children` | `ReactNode` | 같은 높이와 스타일의 Button 또는 IconButton을 순서대로 넣습니다. |
| `aria-label` | `string` | 그룹 이름을 지정합니다. aria-labelledby를 쓰면 생략할 수 있습니다. |
| `aria-labelledby` | `string` | 보이는 그룹 이름의 요소 ID를 연결합니다. |

## Playground

Playground에서 라이트·다크 테마로 확인할 수 있습니다.
