---
verified: 2026-12-24
navigation: component
---
# Banner

페이지나 영역의 상태를 알아야 하는 동안 화면 안에 유지합니다.

## 선택

### 언제 쓰나

- 서비스 이용 제한이나 페이지 단위의 안내를 지속적으로 표시할 때 씁니다.

### 쓰지 않는 경우

- 동작의 짧은 결과는 [ToastProvider](./toast-provider.md), 대상 옆의 짧은 상태는 [Badge](./badge.md), 진행 중 표시는 [Spinner](./spinner.md)를 씁니다.

## Basic usage

```tsx
import { Banner } from '@canon/react'

<Banner tone="notice">오늘 오후부터 보고서 내보내기가 일시 중단됩니다.</Banner>
```

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `children` | `ReactNode` | 안내 내용입니다. 상태는 텍스트로 설명합니다. |
| `tone` | `StatusTone` | 기본값은 informative입니다. `neutral`, positive, notice, negative도 고를 수 있습니다. |
| `urgent` | `boolean` | 기본값은 false입니다. 즉시 읽어야 하는 메시지만 true로 설정합니다. |
| `onDismiss` | `() => void` | 지정하면 닫기 버튼을 렌더링합니다. 호출받은 쪽에서 Banner를 제거합니다. |
| `dismissLabel` | `string` | onDismiss와 함께 비어 있지 않은 닫기 버튼 이름을 지정합니다. |

닫은 뒤 포커스를 옮길 곳은 호출하는 쪽에서 정합니다.

## Playground

메시지의 역할은 기본 status이며 urgent일 때 alert입니다. Playground에서 모든 tone과 닫기 동작을 확인할 수 있습니다.
