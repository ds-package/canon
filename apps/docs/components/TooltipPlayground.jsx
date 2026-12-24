'use client'

import { Button, Tooltip } from '@canon/react'
import { tooltipPlaygroundJsx } from '../lib/tooltip-playground.mjs'
import { OverlayPlayground } from './OverlayPlayground.jsx'

export function TooltipPlayground() {
  return (
    <OverlayPlayground name="tooltip" jsx={tooltipPlaygroundJsx}>
      <Tooltip trigger={<Button>링크 복사</Button>}>클립보드에 복사합니다.</Tooltip>
    </OverlayPlayground>
  )
}
