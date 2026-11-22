import { useState } from 'react'
import { IconButton } from '@canon/react'
import { TrashIcon } from '@phosphor-icons/react/dist/csr/Trash'
import './screens.css'

/** 선택한 메시지를 삭제한다. 서버 API가 생기기 전까지 쓰는 stub이며 몇 초가 걸린다. */
async function deleteMessages(messageIds: string[]): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 2500))
  void messageIds
}

export interface MessageToolbarProps {
  selectedMessageIds: string[]
  onDeleted?: (messageIds: string[]) => void
}

export function MessageToolbar({ selectedMessageIds, onDeleted }: MessageToolbarProps) {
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
        variant="destructive"
        disabled={selectedMessageIds.length === 0}
        pending={deleting}
        pendingLabel="삭제하는 중"
        onPress={handleDelete}
      />
    </div>
  )
}
