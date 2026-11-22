import { useRef, useState } from 'react'
import { TrashIcon } from '@phosphor-icons/react'
import { IconButton } from '@canon/react'

// Stub: replace with the real delete-selected-messages API call.
async function deleteSelectedMessages(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 2000))
}

export function MessageToolbar() {
  const [deleting, setDeleting] = useState(false)
  const inFlight = useRef(false)

  async function handleDelete() {
    if (inFlight.current) return
    inFlight.current = true
    setDeleting(true)
    try {
      await deleteSelectedMessages()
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
        onPress={() => void handleDelete()}
      />
    </div>
  )
}
