import { useState } from 'react'
import { IconButton } from '@canon/react'
import { Trash } from '@phosphor-icons/react'
import './screens.css'

interface MessageToolbarProps {
  selectedMessageIds?: string[]
  onDeleted?: (messageIds: string[]) => void
}

// 서버 호출 stub이다. 실제 삭제 API가 생기면 이 함수만 바꾼다.
// 삭제 요청이 몇 초 걸리는 상황을 흉내 내려고 2초 기다린다.
async function deleteMessages(messageIds: string[]): Promise<void> {
  void messageIds
  await new Promise((resolve) => setTimeout(resolve, 2000))
}

export function MessageToolbar({ selectedMessageIds = [], onDeleted }: MessageToolbarProps) {
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  async function handleDelete() {
    setDeleting(true)
    setDeleteError(null)
    try {
      await deleteMessages(selectedMessageIds)
      onDeleted?.(selectedMessageIds)
    } catch {
      setDeleteError('메시지를 삭제하지 못했습니다. 다시 시도해 주세요.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="message-toolbar">
      {deleteError && <p role="alert">{deleteError}</p>}
      <IconButton
        icon={<Trash />}
        aria-label="선택한 메시지 삭제"
        variant="destructive"
        disabled={selectedMessageIds.length === 0}
        pending={deleting}
        pendingLabel="삭제 중"
        onPress={handleDelete}
      />
    </div>
  )
}
