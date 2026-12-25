---
verified: 2026-12-25
navigation: component
---
# Toolbar

관련 동작을 한 줄에 모으고 키보드로 이동할 수 있게 합니다.

## 선택

### 언제 쓰나

- 같은 영역을 편집하거나 표시 방식을 조정하는 동작을 화살표 키로 탐색하게 할 때 씁니다.

### 쓰지 않는 경우

- 버튼을 붙여 보이게 할 때는 [ButtonGroup](./button-group.md)을 씁니다. ButtonGroup은 키보드 이동을 바꾸지 않습니다.
- 여러 토글의 값을 한 묶음으로 관리할 때는 [ToggleButtonGroup](./toggle-button-group.md)을 씁니다. 그 묶음을 Toolbar 안에 둘 수 있습니다.
- 폭이 부족할 때 뒤쪽 항목을 접으려면 [OverflowList](./overflow-list.md)를 씁니다.

## Basic usage

```tsx
import { Button, Divider, Toolbar } from '@canon/react'

<Toolbar aria-label="편집">
  <Button>복사</Button>
  <Divider orientation="vertical" aria-hidden />
  <Button>붙여넣기</Button>
</Toolbar>
```

Tab으로 도구 모음에 들어가거나 빠져나갑니다.
가로 도구 모음은 좌우 화살표를 쓰고 세로 도구 모음은 위아래 화살표를 씁니다.
비활성 버튼은 건너뜁니다.
TextField, Select, Slider처럼 화살표 키를 쓰는 요소는 넣지 않습니다.
Button, IconButton, ToggleButton과 버튼 묶음을 함께 배치할 수 있습니다.
가로로 배치할 때는 세로 Divider를 씁니다. 세로로 배치할 때는 가로 Divider를 씁니다.

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `children` | `ReactNode` | 필수입니다. 한 줄로 배치할 동작, 묶음, 구분선입니다. |
| `orientation` | `'horizontal' \| 'vertical'` | `horizontal`입니다. 배치와 화살표 키 방향을 지정합니다. |
| `aria-label`, `aria-labelledby` | `string` | 둘 중 하나가 필수입니다. 도구 모음 이름을 지정합니다. |

## Playground

가로와 세로 도구 모음에서 화살표 키 이동, 구분선, 비활성 버튼, 토글을 확인할 수 있습니다.
