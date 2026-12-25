---
verified: 2026-12-25
navigation: component
---
# FormLayout

폼의 필드와 마지막 동작 줄을 한 열에 배치합니다.

## 선택

### 언제 쓰나

- 폼에서 입력 사이의 간격을 정하고 관련 필드와 마지막 동작을 배치할 때 씁니다.

### 쓰지 않는 경우

- 개별 입력의 라벨, 설명, 오류를 연결할 때는 [Field](./field.md) 또는 입력 컴포넌트 자체의 prop을 씁니다.

- 입력과 폼 동작이 없는 요소를 세로로 쌓을 때는 [Stack](./stack.md)을 씁니다.

## Basic usage

```tsx
import { FormLayout, FormLayoutGroup, TextField } from '@canon/react'

<form action="/settings" method="post">
  <FormLayout actions={<button type="submit">저장</button>}>
    <FormLayoutGroup label="연락처">
      <TextField label="이메일" name="email" />
    </FormLayoutGroup>
  </FormLayout>
</form>
```

`FormLayout`은 배치용 `div`입니다. 폼 제출이 필요한 화면에서는 바깥에 HTML `form`을 두고 제출 방식을 지정합니다. 동작 줄은 입력 뒤에 렌더링됩니다. 동작은 넣은 순서대로 놓입니다.

`FormLayoutGroup`은 `FormLayout` 안에서 씁니다. 관련 입력은 `FormLayoutGroup`으로 묶습니다. HTML `fieldset`의 이름은 `legend`가 제공합니다. 그룹에는 비어 있지 않은 `label`이 필요합니다.

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `children` | `ReactNode` | 세로로 배치할 필드와 그룹입니다. |
| `gap` | `StackProps['gap']` | 기본값은 `100`입니다. [Stack](./stack.md)과 같은 간격 단계를 사용합니다. |
| `actions` | `ReactNode` | 필드 뒤 동작 줄에 표시합니다. |

### FormLayoutGroup

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `children` | `ReactNode` | 묶음에 속하는 필드입니다. |
| `label` | `string` | 필수입니다. 화면에 보이는 묶음 이름입니다. |

## Playground

예제에서 배치와 구성 요소를 확인할 수 있습니다.
