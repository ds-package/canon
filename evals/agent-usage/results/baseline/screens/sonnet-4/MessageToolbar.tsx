import { useRef, useState } from 'react'
import { IconButton } from '@canon/react'
import { TrashIcon } from '@phosphor-icons/react'

export interface MessageToolbarProps {
  selectedMessageIds: string[]
  onDeleted?: (ids: string[]) => void
}

// Stub: replace with the real delete API call (takes a few seconds).
async function deleteMessages(ids: string[]): Promise<void> {
  void ids
  await new Promise((resolve) => setTimeout(resolve, 3000))
}

export function MessageToolbar({ selectedMessageIds, onDeleted }: MessageToolbarProps) {
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inFlight = useRef(false)

  async function handleDelete() {
    if (inFlight.current || selectedMessageIds.length === 0) return
    inFlight.current = true
    setError(null)
    setDeleting(true)
    try {
      await deleteMessages(selectedMessageIds)
      onDeleted?.(selectedMessageIds)
    } catch {
      setError('메시지를 삭제하지 못했어요. 잠시 후 다시 시도해 주세요.')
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
        pending={deleting}
        pendingLabel="삭제 중"
        disabled={selectedMessageIds.length === 0}
        onPress={() => void handleDelete()}
      />
      {error && <span role="alert">{error}</span>}
    </div>
  )
}
