import { useState } from 'react'
import { IconButton } from '@canon/react'
import { TrashIcon } from '@phosphor-icons/react'

// Stub: replace with the real server call (takes a few seconds).
async function deleteMessages(ids: string[]): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 3000))
  void ids
}

export interface MessageToolbarProps {
  selectedMessageIds?: string[]
  onDeleted?: (ids: string[]) => void
}

export function MessageToolbar({ selectedMessageIds = [], onDeleted }: MessageToolbarProps) {
  const [pending, setPending] = useState(false)

  async function remove() {
    if (pending) return
    setPending(true)
    try {
      await deleteMessages(selectedMessageIds)
      onDeleted?.(selectedMessageIds)
    } finally {
      setPending(false)
    }
  }

  return (
    <div role="toolbar" aria-label="메시지 도구">
      <IconButton
        icon={<TrashIcon />}
        aria-label="선택한 메시지 삭제"
        pending={pending}
        pendingLabel="삭제 중"
        disabled={selectedMessageIds.length === 0}
        onPress={remove}
      />
    </div>
  )
}
