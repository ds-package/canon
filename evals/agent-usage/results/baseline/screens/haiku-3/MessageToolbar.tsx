import { useState } from 'react'
import { TrashIcon } from '@phosphor-icons/react'
import { IconButton } from '@canon/react'

// Stub: replace with the real delete request for the selected messages.
function requestDeleteSelectedMessages(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 2000))
}

export function MessageToolbar() {
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    if (deleting) return
    setDeleting(true)
    try {
      await requestDeleteSelectedMessages()
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div role="toolbar" aria-label="메시지 도구">
      <IconButton
        icon={<TrashIcon aria-hidden />}
        aria-label="선택한 메시지 삭제"
        pending={deleting}
        pendingLabel="삭제 중"
        onPress={handleDelete}
      />
    </div>
  )
}
