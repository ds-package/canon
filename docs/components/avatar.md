---
verified: 2026-12-24
navigation: component
---
# Avatar

사람이나 조직을 이미지나 머리글자로 표시합니다.

## 선택

### 언제 쓰나

- 작성자나 팀을 목록 또는 프로필에서 알아볼 수 있게 표시할 때 씁니다.

### 쓰지 않는 경우

- 대상의 상태나 개수를 덧붙일 때는 [Badge](./badge.md)를 씁니다.

## Basic usage

```tsx
import { Avatar } from '@canon/react'

<Avatar name="Mina Park" src="/people/mina.jpg" size="lg" />
<Avatar name="Studio North" />
```

이미지가 없거나 불러오지 못하면 이름의 단어마다 첫 글자나 숫자를 찾아 최대 두 개를 표시합니다. 글자나 숫자가 없는 단어는 건너뛰고, 영문은 대문자로 표시합니다.
이름 전체에 글자나 숫자가 없으면 원만 표시하고 접근 가능한 이름은 유지합니다.
이미지와 머리글자는 같은 이름으로 읽힙니다. 옆에 같은 이름이 표시되어 있으면 `aria-hidden`을 지정합니다.

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `name` | `string` | 필수입니다. 접근 가능한 이름과 머리글자의 원천입니다. |
| `src` | `string` | 이미지 URL입니다. 생략하거나 불러오지 못하면 머리글자를 표시합니다. |
| `size` | `'sm' \| 'md' \| 'lg'` | 기본값은 `md`입니다. `size/24`, `size/32`, `size/40`을 차례로 적용합니다. |
| `aria-hidden` | `boolean` | `true`이면 보조 기술에서 숨깁니다. |

## Playground

세 크기에서 이미지, 머리글자, 이미지 로드 실패를 확인할 수 있습니다.
