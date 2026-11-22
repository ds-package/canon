import { useState } from 'react'
import { IconButton } from '@canon/react'
import { TrashIcon } from '@phosphor-icons/react'

// stub: deletes the selected messages on the server (takes a few seconds).
async function deleteMessages(ids: string[]): Promise<void> {
  void ids
  await new Promise((resolve) => setTimeout(resolve, 3000))
}

export function MessageToolbar({ selectedIds = [] }: { selectedIds?: string[] }) {
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleDelete() {
    if (deleting) return
    setError(null)
    setDeleting(true)
    try {
      await deleteMessages(selectedIds)
    } catch {
      setError('메시지를 삭제하지 못했습니다.')
    } finally {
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
      {error && <span role="alert">{error}</span>}
    </div>
  )
}
