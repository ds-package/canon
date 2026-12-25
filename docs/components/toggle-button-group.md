---
navigation: component
---
# ToggleButtonGroup

여러 버튼을 각각 켜고 끕니다.

## 선택

### 언제 쓰나

- 편집 도구에서 여러 표시 옵션을 독립적으로 켜고 끌 때 씁니다.

### 쓰지 않는 경우

- 동작을 실행하는 버튼을 붙일 때는 [ButtonGroup](./button-group.md)을 씁니다.
- 하나만 고를 때는 [SegmentedControl](./segmented-control.md)을 씁니다.

## Basic usage

```tsx
import { ToggleButtonGroup, ToggleButton } from '@canon/react'

<ToggleButtonGroup aria-label="표시 옵션" defaultValue={['grid']}>
  <ToggleButton value="grid">격자</ToggleButton>
  <ToggleButton value="ruler">눈금자</ToggleButton>
</ToggleButtonGroup>
```

## Tooltip

Tooltip과 트리거는 같은 클라이언트 컴포넌트에서 만듭니다.

```tsx
'use client'

import { ToggleButton, ToggleButtonGroup, Tooltip } from '@canon/react'

export function DisplayOptions() {
  return (
    <ToggleButtonGroup aria-label="표시 옵션">
      <Tooltip trigger={<ToggleButton value="grid">격자</ToggleButton>}>
        편집 영역에 격자를 표시합니다.
      </Tooltip>
    </ToggleButtonGroup>
  )
}
```

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `children` | `ReactNode` | Tooltip으로 감싼 ToggleButton도 묶음에 연결됩니다. 각 ToggleButton에 비어 있지 않은 `value`를 지정합니다. 값은 묶음 안에서 겹치지 않게 합니다. 각 버튼에 `checked`, `defaultChecked`, `onCheckedChange`를 직접 지정하면 오류가 납니다. |
| `value` | `readonly string[]` | 제어 방식에서 켜진 값을 지정합니다. onValueChange와 함께 씁니다. |
| `defaultValue` | `readonly string[]` | 비제어 방식에서 처음 켜진 값입니다. 기본값은 빈 배열입니다. |
| `onValueChange` | `(value: string[]) => void` | 변경 후 켜진 값을 받습니다. 켤 때는 값을 배열 끝에 추가하고 끌 때는 해당 값을 제거합니다. |
| `aria-label` | `string` | 그룹 이름을 지정합니다. aria-labelledby를 쓰면 생략할 수 있습니다. |
| `aria-labelledby` | `string` | 보이는 그룹 이름의 요소 ID를 연결합니다. |

## Playground

Playground에서 라이트·다크 테마로 확인할 수 있습니다.
