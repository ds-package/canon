---
verified: 2026-12-24
navigation: component
---
# ToggleButton

ToggleButton은 버튼 하나로 켜짐과 꺼짐을 전환합니다.

## 선택

### 언제 쓰나

- 편집 도구에서 격자 보기처럼 한 기능의 켜짐 상태를 유지하는 버튼에 씁니다.

### 쓰지 않는 경우

- 현재 화면에서 일회성 동작을 실행하면 [Button](./button.md)을 씁니다.
- 여러 기능을 한 묶음에서 독립적으로 켜고 끌 때는 [ToggleButtonGroup](./toggle-button-group.md)을 씁니다.
- 여러 값 중 하나를 고르면 [SegmentedControl](./segmented-control.md)을 씁니다.
- 같은 위치에서 내용 패널을 전환하면 [Tabs](./tabs.md)를 씁니다.
- 환경 설정에서 상태를 켜고 끄면 Switch를 씁니다.

## Basic usage

```tsx
import { ToggleButton } from '@canon/react'

<ToggleButton defaultChecked>격자 표시</ToggleButton>
```

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `children` | `string` | 화면에 보이는 필수 이름입니다. 상태가 바뀌어도 이름을 유지합니다. |
| `size` | `'sm' \| 'md' \| 'lg'` | 기본값은 `md`입니다. |
| `disabled` | `boolean` | 눌러도 상태가 바뀌지 않습니다. |
| `value` | `string` | ToggleButtonGroup에서 버튼을 식별하는 고유한 값입니다. 단독으로 쓸 때는 생략합니다. 묶음 안에서 비어 있으면 오류가 납니다. |
| `checked`, `defaultChecked` | `boolean` | 현재 값과 초기 값입니다. 둘 다 생략하면 꺼진 상태로 시작합니다. |
| `onCheckedChange` | `(checked: boolean) => void` | 제어 방식에서 필요합니다. |

## Usage guidelines

- 상태는 `aria-pressed`로 전달합니다. 이름은 두 상태에서 동일하게 유지합니다.
- ToggleButtonGroup 안에서는 `checked`, `defaultChecked`, `onCheckedChange`를 지정하면 오류가 납니다.
- Space와 Enter로 상태를 바꿀 수 있습니다.

## Playground

버튼을 눌러 켜짐과 꺼짐을 확인하고 키보드로도 눌러 보세요.
