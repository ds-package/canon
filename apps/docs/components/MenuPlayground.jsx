'use client'

import { useState } from 'react'
import { Button, Menu, MenuItem } from '@canon/react'
import { menuPlaygroundJsx } from '../lib/menu-playground.mjs'
import { OverlayPlayground } from './OverlayPlayground.jsx'

export function MenuPlayground() {
  const [action, setAction] = useState('')
  return (
    <OverlayPlayground name="menu" jsx={menuPlaygroundJsx}>
      <Menu trigger={<Button>문서 작업</Button>}>
        <MenuItem id="rename" onPress={() => setAction('이름 바꾸기')}>이름 바꾸기</MenuItem>
        <MenuItem id="duplicate" onPress={() => setAction('복제')}>복제</MenuItem>
        <MenuItem id="archive" disabled>보관</MenuItem>
      </Menu>
      {action && <p role="status">{action} 명령을 실행했어요.</p>}
    </OverlayPlayground>
  )
}
