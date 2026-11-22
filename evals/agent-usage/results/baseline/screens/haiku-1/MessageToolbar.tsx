import { useRef, useState } from 'react'
import { IconButton } from '@canon/react'
import { TrashIcon } from '@phosphor-icons/react'

// stub: 선택한 메시지 삭제 서버 호출이 아직 없다. 몇 초 걸린다고 가정한다.
async function deleteSelectedMessages(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 3000))
}

interface MessageToolbarProps {
  onDelete?: () => Promise<void>
}

export function MessageToolbar({ onDelete = deleteSelectedMessages }: MessageToolbarProps) {
  const [deleting, setDeleting] = useState(false)
  // 상태 갱신 전에 들어온 중복 누름도 막기 위해 ref로 진행 여부를 잡아 둔다.
  const inFlight = useRef(false)

  async function handleDelete() {
    if (inFlight.current) return
    inFlight.current = true
    setDeleting(true)
    try {
      await onDelete()
    } finally {
      inFlight.current = false
      setDeleting(false)
    }
  }

  return (
    <div role="toolbar" aria-label="메시지 도구">
      <IconButton
        aria-label="선택한 메시지 삭제"
        icon={<TrashIcon aria-hidden size={18} />}
        variant="quiet"
        pending={deleting}
        pendingLabel="삭제하는 중"
        onPress={handleDelete}
      />
    </div>
  )
}
