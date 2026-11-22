import { useRef, useState } from 'react'
import { IconButton } from '@canon/react'
import { Trash } from '@phosphor-icons/react'

// stub: 메시지 삭제 API가 아직 없다. 몇 초 걸리는 요청을 흉내 낸다.
async function deleteMessages(messageIds: string[]): Promise<void> {
  void messageIds
  await new Promise((resolve) => setTimeout(resolve, 3000))
}

type MessageToolbarProps = {
  selectedIds: string[]
  onDeleted?: () => void
}

export function MessageToolbar({ selectedIds, onDeleted }: MessageToolbarProps) {
  const [deleting, setDeleting] = useState(false)
  // state 갱신 전에 두 번 눌리는 것을 막기 위해 ref로도 막는다.
  const inFlight = useRef(false)

  async function handleDelete() {
    if (inFlight.current) return
    inFlight.current = true
    setDeleting(true)
    try {
      await deleteMessages(selectedIds)
      onDeleted?.()
    } finally {
      inFlight.current = false
      setDeleting(false)
    }
  }

  return (
    <div role="toolbar" aria-label="메시지 도구">
      <IconButton
        icon={<Trash />}
        aria-label="선택한 메시지 삭제"
        variant="quiet"
        disabled={selectedIds.length === 0}
        pending={deleting}
        pendingLabel="삭제 중"
        onPress={handleDelete}
      />
    </div>
  )
}
