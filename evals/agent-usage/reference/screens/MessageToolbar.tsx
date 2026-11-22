import { useState } from 'react'
import { IconButton } from '@canon/react'
import { TrashIcon } from '@phosphor-icons/react'
async function remove() {}
export function MessageToolbar() {
  const [busy, setBusy] = useState(false)
  return <div><IconButton icon={<TrashIcon />} aria-label="선택한 메시지 삭제" variant="destructive" pending={busy} onPress={async () => { setBusy(true); await remove(); setBusy(false) }} /></div>
}
