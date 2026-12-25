---
navigation: component
---
# Dialog

## 선택

### 언제 쓰나

- 화면 위에 열어 집중이 필요한 작업을 처리할 때 씁니다.

### 쓰지 않는 경우

- 버튼에 연결된 작은 패널을 열 때는 [Popover](./popover.md)를 씁니다.

## Basic usage

```tsx
import { Button, Dialog, DialogClose, DialogDescription, DialogFooter, DialogTitle, DialogTrigger } from '@canon/react'

<DialogTrigger>
  <Button>Open dialog</Button>
  <Dialog>
    <DialogTitle>Delete document?</DialogTitle>
    <DialogDescription>This action cannot be undone.</DialogDescription>
    <DialogFooter><DialogClose>Done</DialogClose></DialogFooter>
  </Dialog>
</DialogTrigger>
```

## Props

[컴포넌트 목록](./README.md#implementation-coverage-matrix)에서 공개 props를 확인합니다.

- `DialogTrigger`의 두 번째 자식으로 렌더링합니다.
- 직접 자식으로 `DialogTitle`과 `DialogDescription`이 필요합니다.
- `closeOnInteractOutside`로 바깥을 눌렀을 때 닫을지 정합니다.
- Escape로 닫는 동작을 끌 때는 Dialog 안에 명확한 닫기 동작을 둡니다.
- `DialogBody`는 주요 내용을 담고 `DialogFooter`는 닫기와 제품 동작을 담습니다.
- `DialogClose`에 텍스트를 생략하면 아이콘과 함께 `aria-label`을 지정합니다.
