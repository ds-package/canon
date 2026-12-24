---
verified: 2026-12-24
navigation: component
---
# ToastProvider

Toast는 방금 실행한 동작의 짧은 결과입니다. ToastProvider로 앱을 감싸고 하위 컴포넌트에서 useToast로 알림을 추가합니다.

## 선택

### 언제 쓰나

- 저장이나 복사처럼 방금 실행한 동작의 결과를 작업 흐름을 유지한 채 전할 때 씁니다.

### 쓰지 않는 경우

- 계속 알아야 하는 정보는 [Banner](./banner.md), 대상에 붙는 상태는 [Badge](./badge.md), 완료 전의 대기 표시는 [Spinner](./spinner.md)를 씁니다.

## Basic usage

```tsx
import { Button, ToastProvider, useToast } from '@canon/react'

function CopyButton() {
  const showToast = useToast()
  return (
    <Button onPress={async () => {
      await navigator.clipboard.writeText(window.location.href)
      showToast({ children: '링크를 복사했어요.', tone: 'positive', dismissLabel: '복사 알림 닫기' })
    }}>
      링크 복사
    </Button>
  )
}

<ToastProvider>
  <CopyButton />
</ToastProvider>
```

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `children` | `ReactNode` | useToast를 호출하는 앱 또는 영역입니다. 앱을 감싸면 고정 배치가 주변 컨테이너의 영향을 덜 받습니다. |

### ToastOptions

`useToast()`가 돌려주는 함수는 다음 옵션을 받습니다.

| 옵션 | 타입 | 기본값·의미 |
| --- | --- | --- |
| `children` | `string` | 읽히는 필수 메시지입니다. |
| `tone` | `StatusTone` | 기본값은 `neutral`입니다. `informative`, `positive`, `notice`, `negative`도 고를 수 있습니다. |
| `urgent` | `boolean` | 기본값은 `false`이며 `status`로 알립니다. 즉시 읽어야 하는 경우 `true`로 지정하면 `alert`로 알립니다. |
| `duration` | `number` | 기본값은 5,000ms입니다. 메시지를 읽을 충분한 시간을 지정합니다. |
| `dismissLabel` | `string` | 닫기 버튼의 필수 이름입니다. |
| `action` | `{ label: string; onPress: () => void }` | 보조 동작입니다. 동작이 있으면 시간이 지나도 자동으로 닫히지 않습니다. |

알림을 열 때 현재 포커스는 그대로 유지됩니다.
최대 다섯 개까지 표시하며 새 알림이 한도를 넘으면 가장 오래된 알림부터 사라집니다.
한도를 넘으면 보조 동작이 있거나 긴급한 알림도 사라질 수 있습니다.
키보드나 보조 기술로 알림을 닫으면 다음 알림의 닫기 버튼으로 포커스가 이동합니다. 다음 알림이 없으면 이전 알림의 닫기 버튼으로 이동합니다.
포인터가 알림 위에 있거나 알림의 버튼에 포커스가 있을 때는 남은 시간을 멈춥니다.
자동으로 사라지는 메시지에는 중요한 정보나 보조 동작을 담지 않습니다.

## Playground

버튼을 눌러 tone별 알림을 추가할 수 있습니다. 추가된 순서대로 오래된 알림이 위에 쌓입니다.
