import { useRef, useState } from 'react'
import { IconButton } from '@canon/react'
import { TrashIcon } from '@phosphor-icons/react'

// 서버 연동 전 stub. 실제 구현에서는 삭제 API를 호출하고 응답이 올 때까지 기다린다.
async function deleteMessages(messageIds: string[]): Promise<void> {
  void messageIds
  await new Promise((resolve) => setTimeout(resolve, 2000))
}

interface MessageToolbarProps {
  selectedMessageIds: string[]
  onDeleted?: (messageIds: string[]) => void
}

export function MessageToolbar({ selectedMessageIds, onDeleted }: MessageToolbarProps) {
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inFlight = useRef(false)

  async function handleDelete() {
    // 상태 갱신은 비동기라 연속 입력을 막기 위해 ref로도 확인한다.
    if (inFlight.current || selectedMessageIds.length === 0) return
    inFlight.current = true
    setDeleting(true)
    setError(null)
    try {
      await deleteMessages(selectedMessageIds)
      onDeleted?.(selectedMessageIds)
    } catch {
      setError('메시지를 삭제하지 못했습니다. 다시 시도해 주세요.')
    } finally {
      inFlight.current = false
      setDeleting(false)
    }
  }

  return (
    <div role="toolbar" aria-label="메시지 도구">
      <IconButton
        icon={<TrashIcon />}
        aria-label="선택한 메시지 삭제"
        variant="quiet"
        disabled={selectedMessageIds.length === 0}
        pending={deleting}
        pendingLabel="삭제 중"
        onPress={handleDelete}
      />
      {error && <p role="alert">{error}</p>}
    </div>
  )
}
