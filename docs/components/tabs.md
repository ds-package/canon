---
verified: 2026-12-24
navigation: component
---
# Tabs

Tabs는 같은 자리에서 현재 탭에 연결된 내용 패널을 보여 줍니다.

## 선택

### 언제 쓰나

- 프로젝트의 요약과 변경 이력처럼 같은 자리에서 내용 패널을 전환할 때 씁니다.

### 쓰지 않는 경우

- 패널 없이 보기 방식이나 필터 값 하나를 고르면 [SegmentedControl](./segmented-control.md)을 씁니다.
- 한 기능을 독립적으로 켜고 끄면 [ToggleButton](./toggle-button.md)을 씁니다.

## Basic usage

```tsx
import { Tab, TabList, TabPanel, Tabs } from '@canon/react'

<Tabs defaultValue="summary">
  <TabList aria-label="프로젝트">
    <Tab id="summary">요약</Tab>
    <Tab id="history">변경 이력</Tab>
  </TabList>
  <TabPanel id="summary">프로젝트 요약</TabPanel>
  <TabPanel id="history">최근 변경 사항</TabPanel>
</Tabs>
```

## Props

| 컴포넌트 | Prop | 타입과 의미 |
| --- | --- | --- |
| Tabs | `children` | `ReactNode`. TabList와 대응하는 TabPanel로 구성합니다. |
| Tabs | `size` | `'sm' \| 'md' \| 'lg'`. 기본값은 `md`입니다. |
| Tabs | `value`, `defaultValue` | `string`. 선택된 Tab의 id입니다. 둘 다 생략하면 첫 사용 가능한 탭이 선택됩니다. |
| Tabs | `onValueChange` | `(value: string) => void`. 제어 방식에서 필요합니다. |
| TabList | `children` | `ReactNode`. Tab 목록입니다. |
| TabList | `aria-label`, `aria-labelledby` | `string`. 목록 이름을 지정하거나 보이는 제목에 연결합니다. |
| Tab | `id`, `children` | `string`. 고유한 선택 key와 화면에 보이는 이름입니다. |
| Tab | `disabled` | `boolean`. 선택과 키보드 탐색에서 제외합니다. |
| TabPanel | `id`, `children` | `string`, `ReactNode`. 연결할 Tab의 id와 패널 내용입니다. |

## Usage guidelines

- Tabs의 자식은 TabList 하나와 TabPanel들로 구성하고, TabList의 자식에는 Tab을 둡니다. Fragment로 묶을 수 있습니다.
- Tab마다 공백이 없는 같은 `id`의 TabPanel이 하나 있어야 합니다. 짝이 없거나 Tab끼리 또는 TabPanel끼리 `id`가 겹치면 오류가 발생합니다.
- 사용 가능한 탭을 하나 이상 둡니다.
- 좌우 방향키는 비활성 탭을 건너뜁니다. Home과 End는 처음과 마지막 사용 가능한 탭으로 이동합니다.
- 탭에 포커스가 이동하면 바로 선택됩니다. 패널은 DOM에 유지하고 선택한 패널만 보여 줍니다.
- 모든 패널이 처음부터 마운트되므로 각 패널의 effect와 데이터 요청이 처음에 함께 실행됩니다.
- 숨은 패널의 필수 입력이 비어 있으면 폼 제출을 막을 수 있습니다.
- 숨은 패널의 입력도 폼 제출 대상에 포함됩니다.
- 데이터 요청이나 렌더링 비용이 큰 패널은 TabPanel을 유지하고, 제어 중인 `value`가 일치할 때만 그 안의 내용을 렌더링합니다.
- 포커스 이동 시 내용을 바로 보여 줄 수 있도록 준비합니다.

## Playground

선택과 비활성 상태를 확인하고, 키보드로 탭을 이동해 보세요.
