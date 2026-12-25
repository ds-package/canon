---
navigation: component
---
# SelectableCard

카드 면 전체를 눌러 선택을 바꿉니다. 선택 상태는 테두리와 표시 기호로 확인할 수 있습니다.

## 선택

### 언제 쓰나

- 이름과 보조 설명을 함께 보여 주고 카드 면 전체로 옵션을 선택하게 할 때 씁니다.

### 쓰지 않는 경우

- 선택 상태를 유지할 필요 없이 카드를 눌러 이동하거나 동작을 실행할 때는 [ClickableCard](./clickable-card.md)를 씁니다.
- 간단한 한 줄 옵션이면 Checkbox를 씁니다.
- 여러 카드의 값을 함께 관리할 때는 [SelectableCardGroup](./selectable-card-group.md)으로 묶습니다.

## Basic usage

```tsx
import { SelectableCard } from '@canon/react'

<SelectableCard description="완료된 작업을 이메일로 알려 드립니다." defaultChecked>
  완료 알림
</SelectableCard>
```

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `children` | `string` | 화면에 보이는 선택지 이름입니다. |
| `description` | `string` | 선택지 이름 아래에 표시하는 보조 설명입니다. |
| `disabled` | `boolean` | 선택을 바꾸지 못하게 합니다. |
| `value` | `string` | 묶음 안에서만 사용하며 비어 있지 않은 값이 필수입니다. |
| `checked`, `onCheckedChange` | `boolean`, `(checked: boolean) => void` | 단독 카드의 선택을 외부에서 관리할 때 함께 전달합니다. 콜백만 전달해 변경을 관찰할 수도 있습니다. |
| `defaultChecked` | `boolean` | 단독 카드의 초기 선택 상태입니다. 기본값은 `false`이며 `checked`와 함께 쓰지 않습니다. |

## Usage guidelines

- form 제출 값은 전달하지 않습니다. 선택 변경은 `onCheckedChange`로 받습니다.
- 단독 카드는 체크박스로 동작합니다. Space로 켜고 끕니다.
- 묶음 안에서는 카드의 `checked`, `defaultChecked`, `onCheckedChange`를 지정하면 오류가 발생합니다.

## Playground

선택, 미선택, 비활성 상태를 확인할 수 있습니다.
