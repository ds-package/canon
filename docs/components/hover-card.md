---
navigation: component
---
# HoverCard

링크에 포인터나 키보드 포커스를 두면 보충 내용을 미리 보여 줍니다.

## 선택

### 언제 쓰나

- 링크의 목적지에 관한 보충 내용을 현재 위치에서 미리 확인할 때 씁니다.

### 쓰지 않는 경우

- 버튼에 짧은 글자 설명을 붙일 때는 [Tooltip](./tooltip.md)을 씁니다.
- 눌러서 여는 면이 필요하면 [Popover](./popover.md) 또는 [InfoTip](./info-tip.md)을 씁니다.

## Basic usage

```tsx
import { HoverCard } from '@canon/react'

<HoverCard trigger={<a href="/reports">보고서</a>}>
  분기별 보고서를 모았습니다.
</HoverCard>
```

트리거에는 비어 있지 않은 `href`를 가진 HTML 링크를 지정합니다.
Canon Link는 아직 트리거로 쓸 수 없습니다.
`position`을 지정한 `overflow: hidden` 조상 안에서는 카드가 잘립니다.
키보드 포커스는 즉시 열고 포인터로 가리키면 잠시 뒤에 엽니다.
키보드로 연 카드는 스크롤 중에도 열려 있습니다.
Tab으로 카드 안팎을 이동할 수 있고 Escape로 닫을 수 있습니다.
터치에서는 링크 자체의 이동 동작을 사용합니다.
미리 보기 안에만 필요한 정보나 동작을 두지 않습니다.

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `trigger` | `ReactElement` | 필수입니다. `href`가 있는 HTML `<a>`를 지정합니다. |
| `children` | ReactNode | 필수입니다. 링크의 미리 보기 내용을 넣습니다. |

## Playground

트리거에 포커스를 두고 카드 안팎으로 Tab 이동한 뒤 Escape로 닫을 수 있습니다.
