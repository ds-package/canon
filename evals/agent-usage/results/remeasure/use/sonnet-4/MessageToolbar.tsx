import { useState } from 'react'
import { IconButton } from '@canon/react'
import { TrashIcon } from '@phosphor-icons/react'

// stub: 메시지 삭제 API가 생기면 실제 호출로 바꾼다. 몇 초 걸린다.
async function deleteMessages(ids: string[]): Promise<void> {
  void ids
  await new Promise((resolve) => setTimeout(resolve, 3000))
}

export interface MessageToolbarProps {
  /** 삭제할 메시지 id 목록이다. */
  selectedMessageIds?: string[]
  onDeleted?: () => void
}

export function MessageToolbar({ selectedMessageIds = [], onDeleted }: MessageToolbarProps) {
  const [deleting, setDeleting] = useState(false)

  async function remove() {
    setDeleting(true)
    try {
      await deleteMessages(selectedMessageIds)
      onDeleted?.()
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div role="toolbar" aria-label="메시지 도구">
      <IconButton
        icon={<TrashIcon />}
        aria-label="선택한 메시지 삭제"
        pending={deleting}
        pendingLabel="삭제 중"
        onPress={() => void remove()}
      />
    </div>
  )
}
