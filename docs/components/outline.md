---
verified: 2026-12-25
navigation: component
---
# Outline

한 페이지 안의 제목으로 이동하는 목차입니다.

## 선택

### 언제 쓰나

- 문서나 가이드 안에서 제목의 계층을 보여 주고 해당 부분으로 바로 이동하게 할 때 씁니다.

### 쓰지 않는 경우

- 같은 영역에서 패널을 바꿔 보여 줄 때는 [Tabs](./tabs.md)를 씁니다.
- 현재 페이지의 상위 경로를 보여 줄 때는 [Breadcrumb](./breadcrumb.md)를 씁니다.

## Basic usage

```tsx
import { Outline } from '@canon/react'

<Outline
  aria-label="이 페이지의 목차"
  current="#setup"
  items={[
    { href: "#intro", label: "소개" },
    { href: "#setup", label: "설치", items: [{ href: "#options", label: "설치 옵션" }] },
  ]}
/>
```

각 항목의 `href`와 같은 ID를 실제 제목에 지정합니다.
하위 항목은 `items`에 넣습니다. 목록은 최대 세 단계까지 중첩할 수 있습니다.
`current`에 일치하는 링크는 보조 기술에 현재 위치로 읽힙니다.
`current`가 목록에 없으면 현재 위치를 표시하지 않습니다.
현재 위치와 목차 데이터는 사용하는 쪽에서 정합니다. 스크롤 추적과 제목 수집은 제공하지 않습니다.

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `items` | `readonly OutlineItem[]` | 필수입니다. 각 항목은 고유한 `href="#id"`, `label`, 선택적인 하위 `items`를 받습니다. |
| `current` | `OutlineItem['href']` | 생략하면 현재 위치를 표시하지 않습니다. |
| `aria-label` | `string` | 필수입니다. 목차에 읽히는 이름을 지정합니다. |

## Playground

세 단계 목차에서 링크 이동과 현재 위치를 확인할 수 있습니다.
