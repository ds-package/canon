---
navigation: component
---
# ToggleButtonGroup

여러 버튼을 각각 켜고 끕니다.

## 선택

### 언제 쓰나

- 편집 도구에서 여러 표시 옵션을 독립적으로 켜고 끌 때 씁니다.

### 쓰지 않는 경우

- 하나만 고를 때는 [SegmentedControl](./segmented-control.md)을 씁니다.

## Basic usage

```tsx
import { ToggleButtonGroup, ToggleButton } from '@canon/react'

<ToggleButtonGroup aria-label="표시 옵션" values={['grid', 'ruler']} defaultValue={['grid']}>
  <ToggleButton>격자</ToggleButton>
  <ToggleButton>눈금자</ToggleButton>
</ToggleButtonGroup>
```

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `children` | `ReactNode` | ToggleButton을 순서대로 넣습니다. 개별 버튼에는 checked, defaultChecked, onCheckedChange를 지정하지 않습니다. |
| `values` | `readonly string[]` | 자식마다 고유하고 비어 있지 않은 값이 하나씩 필요합니다. 자식과 같은 순서로 지정합니다. |
| `value` | `readonly string[]` | 제어 방식에서 켜진 값을 지정합니다. onValueChange와 함께 씁니다. |
| `defaultValue` | `readonly string[]` | 비제어 방식에서 처음 켜진 값입니다. 기본값은 빈 배열입니다. |
| `onValueChange` | `(value: string[]) => void` | 변경 후 켜진 값을 자식 순서대로 받습니다. |
| `aria-label` | `string` | 그룹 이름을 지정합니다. aria-labelledby를 쓰면 생략할 수 있습니다. |
| `aria-labelledby` | `string` | 보이는 그룹 이름의 요소 ID를 연결합니다. |

## Playground

Playground에서 라이트·다크 테마로 확인할 수 있습니다.
