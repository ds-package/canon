---
navigation: component
---
# InfoTip

정보 아이콘 버튼에 짧은 설명을 연결합니다.

## 선택

### 언제 쓰나

- 설정이나 항목 옆에 필요할 때만 읽는 짧은 보충 설명을 붙일 때 씁니다.

### 쓰지 않는 경우

- 기존 버튼의 동작을 보충할 때는 [Tooltip](./tooltip.md)을 씁니다.
- 설명 안에 링크나 버튼이 필요하면 [Popover](./popover.md)를 씁니다.

## Basic usage

```tsx
import { InfoTip } from '@canon/react'

<InfoTip aria-label="파일 보관 기간 안내">
  파일을 30일 동안 보관합니다.
</InfoTip>
```

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `aria-label` | `string` | 버튼과 설명 패널의 이름입니다. 비어 있으면 오류가 발생합니다. |
| `children` | `string` | 설명에 표시할 짧은 일반 텍스트입니다. 비어 있으면 오류가 발생합니다. |

## Usage guidelines

- 누르거나 키보드로 포커스하면 설명을 엽니다. Escape 또는 바깥 클릭으로 닫습니다.
- 설명 패널은 Popover의 대화 상자 동작을 따릅니다. 닫으면 키보드 포커스가 정보 버튼으로 돌아옵니다.
- 작업에 꼭 필요한 정보는 화면에 바로 보이는 텍스트로 둡니다.

## Playground

포커스하거나 정보 아이콘을 눌러 설명을 확인할 수 있습니다.
