import { useState } from 'react'
import { IconButton } from '@canon/react'
import { TrashIcon } from '@phosphor-icons/react'

export interface MessageToolbarProps {
  selectedMessageIds: string[]
  onDeleted?: (messageIds: string[]) => void
}

// stub: 서버 메시지 삭제 API가 생기면 교체한다. 삭제 요청은 몇 초 걸린다.
function deleteMessages(messageIds: string[]): Promise<void> {
  void messageIds
  return new Promise((resolve) => setTimeout(resolve, 2000))
}

export function MessageToolbar({ selectedMessageIds, onDeleted }: MessageToolbarProps) {
  const [deleting, setDeleting] = useState(false)
  const hasSelection = selectedMessageIds.length > 0

  async function handleDelete() {
    if (deleting || !hasSelection) return
    setDeleting(true)
    try {
      await deleteMessages(selectedMessageIds)
      onDeleted?.(selectedMessageIds)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div role="toolbar" aria-label="메시지 도구">
      <IconButton
        icon={<TrashIcon aria-hidden size={18} />}
        aria-label="선택한 메시지 삭제"
        variant="quiet"
        disabled={!hasSelection}
        pending={deleting}
        pendingLabel="삭제 중"
        onPress={handleDelete}
      />
    </div>
  )
}
