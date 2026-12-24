---
verified: 2026-12-24
navigation: component
---
# Link

다른 위치로 이동하는 글자 링크입니다.

## 선택

### 언제 쓰나

- 문장 안이나 독립된 글자로 다른 페이지나 위치를 안내할 때 씁니다.

### 쓰지 않는 경우

- 현재 화면에서 명령을 실행할 때는 [Button](./button.md)을 씁니다.

## Basic usage

```tsx
import { Link } from '@canon/react'

<Link href="/reports">보고서 보기</Link>
<Link href="https://example.com" target="_blank" newWindowLabel="새 탭에서 열림">
  공개 자료 보기
</Link>
```

색과 밑줄로 문장 안의 링크를 구별합니다. 키보드로 링크에 이동하면 focus 테두리가 보입니다. 목적지가 없거나 사용할 수 없으면 Link 대신 일반 글자로 표시합니다.
신뢰할 수 없는 URL은 Link에 전달하기 전에 사용하는 쪽에서 검증합니다.
예제에서 화면에는 ‘공개 자료 보기’만 표시되며, 보조 기술에 전달되는 링크 이름은 ‘공개 자료 보기 (새 탭에서 열림)’입니다.

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `children` | `string` | 목적지를 설명하는 비어 있지 않은 글자입니다. |
| `href` | `string` | 필수입니다. 이동할 URL이나 페이지 안의 앵커입니다. |
| `target` | `'_self' \| '_blank'` | 기본적으로 현재 탭에서 이동합니다. `_blank`는 새 탭을 열고 `rel="noopener noreferrer"`를 적용합니다. |
| `newWindowLabel` | `string` | `target="_blank"`일 때 필수입니다. 서비스 언어로 지정하며 화면에서는 숨기고 접근 가능한 링크 이름에 덧붙입니다. |

## Playground

문장 안의 링크와 새 탭 링크의 표시를 확인할 수 있습니다.
