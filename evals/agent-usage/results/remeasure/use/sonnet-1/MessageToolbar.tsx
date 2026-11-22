import { useState } from 'react'
import { IconButton } from '@canon/react'
import { TrashIcon } from '@phosphor-icons/react'

// stub: 실제 삭제 API로 교체한다. 몇 초 걸린다.
async function deleteMessages(ids: string[]): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 3000))
  void ids
}

export interface MessageToolbarProps {
  selectedIds?: string[]
  onDeleted?: () => void
}

export function MessageToolbar({ selectedIds = [], onDeleted }: MessageToolbarProps) {
  const [pending, setPending] = useState(false)

  async function remove() {
    setPending(true)
    try {
      await deleteMessages(selectedIds)
      onDeleted?.()
    } finally {
      setPending(false)
    }
  }

  return (
    <div role="toolbar" aria-label="메시지 도구">
      <IconButton
        icon={<TrashIcon />}
        aria-label="선택한 메시지 삭제"
        variant="destructive"
        pending={pending}
        pendingLabel="삭제 중"
        disabled={selectedIds.length === 0}
        onPress={remove}
      />
    </div>
  )
}
