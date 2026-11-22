import { useState } from 'react'
import { IconButton } from '@canon/react'
import { TrashIcon } from '@phosphor-icons/react'

// Stub: replace with the real delete API call (takes a few seconds).
async function deleteSelectedMessages(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 3000))
}

export function MessageToolbar() {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onDelete() {
    setPending(true)
    setError(null)
    try {
      await deleteSelectedMessages()
    } catch {
      setError('메시지를 삭제하지 못했어요. 다시 시도해 주세요.')
    } finally {
      setPending(false)
    }
  }

  return (
    <div role="toolbar" aria-label="메시지 도구">
      <IconButton
        icon={<TrashIcon />}
        aria-label="선택한 메시지 삭제"
        pending={pending}
        pendingLabel="삭제 중"
        onPress={onDelete}
      />
      {error && <p role="alert">{error}</p>}
    </div>
  )
}
