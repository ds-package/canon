---
navigation: component
---
# ClickableCard

카드 면 전체를 하나의 링크나 버튼으로 사용합니다.

## 선택

### 언제 쓰나

- 보고서 요약처럼 여러 표시 요소를 묶은 카드 전체가 한 곳으로 이동하거나 하나의 동작을 실행할 때 씁니다.

### 쓰지 않는 경우

- 함께 읽을 콘텐츠를 한 면에 배치할 때는 [Card](./card.md)를 씁니다.
- 이름과 설명을 표시용 목록의 한 줄로 보여 줄 때는 [ListItem](./list-item.md)을 씁니다.
- 텍스트만으로 이동을 안내할 때는 [Link](./link.md)를 씁니다.
- 짧은 이름으로 동작을 실행할 때는 [Button](./button.md)을 씁니다.
- 카드를 선택 상태로 유지할 때는 [SelectableCard](./selectable-card.md)를 씁니다.

## Basic usage

```tsx
import { ClickableCard } from '@canon/react'

<ClickableCard href="/reports">주간 보고서 보기</ClickableCard>
<ClickableCard onPress={openPreview}>보고서 미리보기</ClickableCard>
```

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `children` | `ReactNode` | 카드 안에 표시하는 콘텐츠입니다. 동작을 읽을 수 있는 이름을 포함합니다. |
| `href` | `string` | 링크 목적지입니다. 비어 있지 않아야 하며 `onPress`와 함께 쓰면 오류가 발생합니다. |
| `onPress` | `ButtonProps['onPress']` | 버튼으로 쓸 때 필요한 동작입니다. |
| `aria-label` | `string` | 카드에 표시된 글자보다 짧은 접근성 이름을 지정합니다. |
| `disabled` | `boolean` | 이동이나 동작을 차단합니다. |

## Usage guidelines

- 카드 안 글자가 모두 이름이 되므로 짧게 구성하거나 `aria-label`로 줄입니다.
- 음성 명령 사용자가 보이는 글자로 카드를 부를 수 있도록 `aria-label`에 카드에 표시된 글자를 포함합니다.
- 내부 콘텐츠는 글자, 이미지, `span`처럼 버튼과 링크 안에 둘 수 있는 표시용 요소로 구성합니다.
- 다른 링크, 버튼, 입력 필드처럼 상호작용하는 요소를 카드 안에 넣지 않습니다.
- 링크는 Enter로 이동합니다. 버튼은 Enter와 Space로 실행합니다.

## Playground

링크와 버튼을 조작하고 비활성 상태를 확인할 수 있습니다.
