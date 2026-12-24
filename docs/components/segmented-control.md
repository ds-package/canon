---
verified: 2026-12-24
navigation: component
---
# SegmentedControl

SegmentedControl은 한 줄에 모인 선택지 중 하나를 고르는 라디오 그룹입니다.

## 선택

### 언제 쓰나

- 보기 방식이나 필터처럼 서로 배타적인 값 몇 개를 바로 비교하고 고를 때 씁니다.

### 쓰지 않는 경우

- 같은 위치에서 내용 패널을 전환하면 [Tabs](./tabs.md)를 씁니다.
- 한 기능을 독립적으로 켜고 끄면 [ToggleButton](./toggle-button.md)을 씁니다.
- 선택지마다 설명이 길면 RadioGroup을 씁니다.

## Basic usage

```tsx
import { SegmentedControl, SegmentedControlOption } from '@canon/react'

<SegmentedControl aria-label="보기 방식" defaultValue="grid">
  <SegmentedControlOption value="grid">격자</SegmentedControlOption>
  <SegmentedControlOption value="list">목록</SegmentedControlOption>
</SegmentedControl>
```

## Props

| 컴포넌트 | Prop | 타입과 의미 |
| --- | --- | --- |
| SegmentedControl | `children` | `ReactNode`. 하나 이상의 SegmentedControlOption입니다. |
| SegmentedControl | `aria-label`, `aria-labelledby` | `string`. 둘 중 하나는 필수입니다. 보이는 제목이 있으면 `aria-labelledby`로 연결합니다. |
| SegmentedControl | `size` | `'sm' \| 'md' \| 'lg'`. 기본값은 `md`입니다. |
| SegmentedControl | `disabled` | `boolean`. 그룹 전체를 비활성화합니다. |
| SegmentedControl | `value`, `defaultValue` | 현재 값 `string \| null`, 초기 값 `string`. 둘 다 생략하면 미선택으로 시작합니다. |
| SegmentedControl | `onValueChange` | `(value: string) => void`. 제어 방식에서 필요합니다. |
| SegmentedControlOption | `value`, `children` | `string`. 그룹에서 고유한 값과 화면에 보이는 이름입니다. |
| SegmentedControlOption | `disabled` | `boolean`. 해당 항목만 비활성화합니다. |

## Usage guidelines

- 항목 이름은 짧게 씁니다.
- 방향키로 다음 또는 이전 값을 선택합니다. 끝에 도달하면 반대쪽으로 순환하고 비활성 항목은 건너뜁니다.
- 이미 선택된 항목을 다시 눌러도 미선택 상태로 돌아가지 않습니다.
- 폼에 값을 제출해야 하는 선택에는 RadioGroup을 씁니다.

## Playground

값을 바꾸고 비활성 항목을 건너뛰는 키보드 동작을 확인해 보세요.
