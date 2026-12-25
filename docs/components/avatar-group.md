---
navigation: component
---
# AvatarGroup

여러 사람이나 조직을 겹친 Avatar로 표시합니다.

## 선택

### 언제 쓰나

- 여러 참여자를 좁은 공간에서 함께 표시할 때 씁니다.

### 쓰지 않는 경우

- 한 사람이나 조직만 표시할 때는 [Avatar](./avatar.md)를 씁니다.

## Basic usage

```tsx
import { AvatarGroup, Avatar } from '@canon/react'

<AvatarGroup aria-label="참여자" maxVisible={2} overflowLabel="외 {count}명">
  <Avatar name="김민아" />
  <Avatar name="박지원" />
  <Avatar name="이서윤" />
</AvatarGroup>
```

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `children` | `ReactNode` | 표시할 Avatar를 순서대로 넣습니다. Avatar 크기는 모두 `md`로 맞춥니다. |
| `maxVisible` | `number` | 앞에서부터 표시할 Avatar 수입니다. 양의 정수를 받고 생략하면 모두 표시합니다. |
| `overflowLabel` | `string` | maxVisible과 함께 지정합니다. 서비스 언어로 쓰고 `{count}` 자리에 나머지 수를 넣습니다. |
| `aria-label` | `string` | 그룹 이름을 지정합니다. aria-labelledby를 쓰면 생략할 수 있습니다. |
| `aria-labelledby` | `string` | 보이는 그룹 이름의 요소 ID를 연결합니다. |

## Playground

Playground에서 라이트·다크 테마로 확인할 수 있습니다.
