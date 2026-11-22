import { useState } from 'react'
import { IconButton } from '@canon/react'
import { TrashIcon } from '@phosphor-icons/react'
import './screens.css'

// stub: replace with the real delete API call (takes a few seconds).
async function deleteMessages(ids: string[]): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 3000))
  void ids
}

export function MessageToolbar({ selectedIds = [] }: { selectedIds?: string[] }) {
  const [pending, setPending] = useState(false)

  async function remove() {
    setPending(true)
    try {
      await deleteMessages(selectedIds)
    } finally {
      setPending(false)
    }
  }

  return (
    <div role="toolbar" aria-label="메시지 도구" className="screen-actions">
      <IconButton
        icon={<TrashIcon />}
        aria-label="선택한 메시지 삭제"
        pending={pending}
        pendingLabel="삭제 중"
        disabled={selectedIds.length === 0}
        onPress={() => void remove()}
      />
    </div>
  )
}
