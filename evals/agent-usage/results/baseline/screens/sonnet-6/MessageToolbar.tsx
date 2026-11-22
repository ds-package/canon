import { useState } from 'react'
import { IconButton } from '@canon/react'
import { TrashIcon } from '@phosphor-icons/react'

// Stub: replace with the real delete API call (takes a few seconds).
async function deleteSelectedMessages(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 3000))
}

export function MessageToolbar() {
  const [pending, setPending] = useState(false)

  async function handleDelete() {
    setPending(true)
    try {
      await deleteSelectedMessages()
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
        onPress={handleDelete}
      />
    </div>
  )
}
