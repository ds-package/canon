import { useState } from 'react'
import { IconButton } from '@canon/react'
import { TrashIcon } from '@phosphor-icons/react/dist/csr/Trash'
import './screens.css'

// stub: 메시지 삭제 API가 생기면 교체한다. 실제 요청처럼 몇 초 걸린다.
async function deleteMessages(ids: readonly string[]): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 3000))
  console.info('deleted messages', ids)
}

export interface MessageToolbarProps {
  /** 목록에서 선택한 메시지 id다. 비어 있으면 삭제 버튼을 쓸 수 없다. */
  selectedMessageIds: readonly string[]
  /** 삭제 요청이 끝난 뒤 호출한다. */
  onDeleted?: (ids: readonly string[]) => void
}

export function MessageToolbar({ selectedMessageIds, onDeleted }: MessageToolbarProps) {
  const [deleting, setDeleting] = useState(false)

  // pending 동안 IconButton은 onPress를 실행하지 않으므로 중복 요청이 생기지 않는다.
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
    <div className="toolbar" role="toolbar" aria-label="메시지 도구">
      <IconButton
        icon={<TrashIcon />}
        aria-label="선택한 메시지 삭제"
        disabled={selectedMessageIds.length === 0}
        pending={deleting}
        pendingLabel="메시지 삭제 중"
        onPress={handleDelete}
      />
    </div>
  )
}
