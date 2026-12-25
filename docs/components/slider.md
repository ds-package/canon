---
verified: 2026-12-25
navigation: component
---
# Slider

범위 안에서 숫자 하나를 고릅니다.

## 선택

### 언제 쓰나

- 음량처럼 최솟값과 최댓값 사이에서 값을 조절할 때 씁니다.

### 쓰지 않는 경우

- 숫자를 직접 입력하거나 값을 세밀하게 편집할 때는 NumberField를 씁니다.

## Basic usage

```tsx
import { Slider } from '@canon/react'

<Slider label="음량" minValue={0} maxValue={100} step={5} defaultValue={40} />
```

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `label` | `ReactNode` | 비어 있지 않은 화면 레이블입니다. |
| `description` | `ReactNode` | 범위와 입력 조건을 설명합니다. |
| `errorMessage` | `ReactNode` | `invalid`가 참이면 필수입니다. |
| `invalid` | `boolean` | 오류 상태와 오류 메시지를 입력에 연결합니다. |
| `disabled` | `boolean` | 값 변경과 포커스를 막습니다. |
| `minValue` | `number` | 최솟값이며 기본값은 `0`입니다. |
| `maxValue` | `number` | 최댓값이며 기본값은 `100`입니다. |
| `step` | `number` | 한 번에 바꾸는 간격입니다. 기본값은 `1`입니다. |
| `name` | `string` | 폼에 제출할 필드 이름입니다. |
| `value` | `number` | 제어 값입니다. `onValueChange`가 필요합니다. |
| `defaultValue` | `number` | 비제어 방식의 초기 값입니다. 생략하면 브라우저가 범위의 중간값을 간격에 맞춥니다. |
| `onValueChange` | `(value: number) => void` | 브라우저에서 값을 바꿀 때 숫자를 전달합니다. |

## Playground

레이블 옆에 현재 값을 표시합니다. 기본, 비활성, 오류 상태를 확인할 수 있습니다. 키보드 동작은 브라우저 기본 동작을 따릅니다. 방향키로 값을 바꾸고 Home과 End로 양 끝을 선택합니다. 값은 브라우저가 `step`에 맞춥니다.
