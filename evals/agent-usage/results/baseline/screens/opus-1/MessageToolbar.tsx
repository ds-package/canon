import { useState } from 'react'
import { IconButton } from '@canon/react'
import { TrashIcon } from '@phosphor-icons/react/dist/csr/Trash'
import './screens.css'

// Stub: replace with the real delete API call. The real request takes a few seconds.
async function deleteMessages(messageIds: string[]): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 3000))
  void messageIds
}

interface MessageToolbarProps {
  selectedMessageIds?: string[]
  onDeleted?: (messageIds: string[]) => void
}

export function MessageToolbar({ selectedMessageIds = [], onDeleted }: MessageToolbarProps) {
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    const ids = selectedMessageIds
    setDeleting(true)
    try {
      await deleteMessages(ids)
      onDeleted?.(ids)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="screen-toolbar" role="toolbar" aria-label="메시지 도구">
      <IconButton
        icon={<TrashIcon weight="bold" />}
        aria-label="선택한 메시지 삭제"
        disabled={selectedMessageIds.length === 0}
        pending={deleting}
        pendingLabel="삭제 중"
        onPress={() => void handleDelete()}
      />
    </div>
  )
}
