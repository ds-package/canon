---
navigation: component
---
# ProgressBar

작업이 얼마나 진행됐는지 가로 막대로 표시합니다.

## 선택

### 언제 쓰나

- 파일 업로드처럼 진행량을 값으로 전달하거나, 값이 집계되기 전 같은 자리에 진행 표시를 유지할 때 씁니다.

### 쓰지 않는 경우

- 남은 양을 알 수 없고 버튼이나 작은 영역에 진행 중 표시가 필요하면 [Spinner](./spinner.md)를 씁니다.
- 로딩 중 콘텐츠가 들어갈 자리를 먼저 보여 주려면 [Skeleton](./skeleton.md)을 씁니다.

## Basic usage

```tsx
import { ProgressBar } from '@canon/react'

<ProgressBar aria-label="파일 업로드" value={3} maxValue={5} />
<ProgressBar aria-label="파일 검사" />
```

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `aria-label` | `string` | 진행 중인 작업을 설명하는 비어 있지 않은 이름입니다. |
| `value` | `number` | 현재 진행량입니다. 범위를 벗어난 값은 0 또는 최댓값으로 제한하고 `NaN`은 0으로 표시합니다. 생략하면 진행량을 알 수 없는 상태입니다. |
| `maxValue` | `number` | 0보다 큰 유한한 최댓값입니다. 기본값은 100입니다. |

진행량을 알 수 없으면 보조 기술에 현재 값을 전달하지 않습니다.
기기에서 모션 감소를 켜면 반복 움직임이 정지합니다.

## Playground

대기, 진행 중, 완료, 진행량을 알 수 없는 상태를 확인합니다.
