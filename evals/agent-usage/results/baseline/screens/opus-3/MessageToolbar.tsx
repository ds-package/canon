import { useState } from 'react'
import { IconButton } from '@canon/react'
import { TrashIcon } from '@phosphor-icons/react/dist/csr/Trash'
import './screens.css'

// Stub: replace with the real API call. Deletion takes a few seconds.
async function deleteMessages(messageIds: string[]): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 3000))
  void messageIds
}

interface MessageToolbarProps {
  selectedMessageIds?: string[]
}

export function MessageToolbar({ selectedMessageIds = [] }: MessageToolbarProps) {
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    // pending already blocks presses; this guards against re-entry before re-render.
    if (deleting) return
    setDeleting(true)
    try {
      await deleteMessages(selectedMessageIds)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="screen-toolbar" role="toolbar" aria-label="메시지 도구">
      <IconButton
        icon={<TrashIcon weight="bold" />}
        aria-label="선택한 메시지 삭제"
        variant="destructive"
        disabled={selectedMessageIds.length === 0}
        pending={deleting}
        pendingLabel="삭제하는 중"
        onPress={handleDelete}
      />
    </div>
  )
}
