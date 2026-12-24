'use client'

import { Button, Checkbox, Popover } from '@canon/react'
import { popoverPlaygroundJsx } from '../lib/popover-playground.mjs'
import { OverlayPlayground } from './OverlayPlayground.jsx'

export function PopoverPlayground() {
  return (
    <OverlayPlayground name="popover" jsx={popoverPlaygroundJsx}>
      <Popover trigger={<Button>공유 설정</Button>}>
        <Checkbox>링크를 가진 사람에게 공개</Checkbox>
      </Popover>
    </OverlayPlayground>
  )
}
