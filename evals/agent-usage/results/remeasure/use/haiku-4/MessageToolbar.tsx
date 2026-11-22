import { useState } from 'react'
import { IconButton } from '@canon/react'
import { Trash } from '@phosphor-icons/react'

// 서버 호출 stub: 메시지 삭제 API가 붙기 전까지 몇 초 기다렸다가 성공한다.
async function deleteMessages(ids: string[]): Promise<void> {
  void ids
  await new Promise((resolve) => setTimeout(resolve, 2000))
}

type MessageToolbarProps = {
  selectedIds: string[]
  onDeleted?: () => void
}

export function MessageToolbar({ selectedIds, onDeleted }: MessageToolbarProps) {
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    // 삭제가 진행 중이면 다시 요청하지 않는다.
    if (deleting) return
    setDeleting(true)
    try {
      await deleteMessages(selectedIds)
      onDeleted?.()
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div role="toolbar" aria-label="메시지 도구">
      <IconButton
        icon={<Trash />}
        aria-label="선택한 메시지 삭제"
        pending={deleting}
        pendingLabel="삭제하는 중"
        disabled={selectedIds.length === 0}
        onPress={() => void handleDelete()}
      />
    </div>
  )
}
