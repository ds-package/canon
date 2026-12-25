import { Avatar, AvatarGroup, Button, ButtonGroup, IconButton, Stack, ToggleButton, ToggleButtonGroup, VisuallyHidden } from '@canon/react'

import { PrimitivesPlayground } from './PrimitivesPlayground.jsx'

export function ButtonGroupPlayground() {
  return (
    <PrimitivesPlayground>
      <ButtonGroup aria-label="페이지 이동">
        <Button disabled>처음</Button>
        <Button>이전</Button>
        <IconButton icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m9 5 7 7-7 7" /></svg>} aria-label="다음" />
      </ButtonGroup>
    </PrimitivesPlayground>
  )
}

export function ToggleButtonGroupPlayground() {
  return (
    <PrimitivesPlayground>
      <ToggleButtonGroup aria-label="표시 옵션" defaultValue={['grid']}>
        <ToggleButton value="grid">격자</ToggleButton>
        <ToggleButton value="ruler">눈금자</ToggleButton>
        <ToggleButton value="guides" disabled>안내선</ToggleButton>
      </ToggleButtonGroup>
    </PrimitivesPlayground>
  )
}

export function AvatarGroupPlayground() {
  return (
    <PrimitivesPlayground>
      <Stack gap="200" align="start">
        <AvatarGroup aria-label="작성자">
          <Avatar name="Mina Park" />
          <Avatar name="김 민아" />
        </AvatarGroup>
        <AvatarGroup aria-label="참여자" maxVisible={2} overflowLabel="외 {count}명">
          <Avatar name="Studio North" src="../../../avatar-preview.png" />
          <Avatar name="박 지원" />
          <Avatar name="이 서윤" />
          <Avatar name="한 은지" />
          <Avatar name="강 지우" />
        </AvatarGroup>
      </Stack>
    </PrimitivesPlayground>
  )
}

export function VisuallyHiddenPlayground() {
  return (
    <PrimitivesPlayground>
      <Stack align="start">
        <Button>
          결제 내역{' '}
          <VisuallyHidden>보기</VisuallyHidden>
        </Button>
      </Stack>
    </PrimitivesPlayground>
  )
}
