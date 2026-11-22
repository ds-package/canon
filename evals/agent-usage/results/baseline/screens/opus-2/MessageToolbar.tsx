import { useState } from 'react'
import { IconButton } from '@canon/react'
import { TrashIcon } from '@phosphor-icons/react/dist/csr/Trash'
import './screens.css'

// Stub: replace with the real message API. Deletion takes a few seconds.
async function deleteMessages(messageIds: readonly string[]): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 3000))
  void messageIds
}

export interface MessageToolbarProps {
  selectedMessageIds: readonly string[]
  onDeleted?: (messageIds: readonly string[]) => void
}

export function MessageToolbar({ selectedMessageIds, onDeleted }: MessageToolbarProps) {
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    // IconButton ignores presses while pending; this guard also covers same-tick double presses.
    if (deleting || selectedMessageIds.length === 0) return
    const ids = [...selectedMessageIds]
    setDeleting(true)
    try {
      await deleteMessages(ids)
      onDeleted?.(ids)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="message-toolbar" role="toolbar" aria-label="메시지 도구">
      <IconButton
        icon={<TrashIcon weight="bold" />}
        aria-label="선택한 메시지 삭제"
        variant="destructive"
        disabled={selectedMessageIds.length === 0}
        pending={deleting}
        pendingLabel="메시지 삭제 중"
        onPress={handleDelete}
      />
    </div>
  )
}
