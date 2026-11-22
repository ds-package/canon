import { useState } from 'react'
import { IconButton } from '@canon/react'
import { TrashIcon } from '@phosphor-icons/react'

// stub: 삭제 API가 생기면 교체한다. 몇 초 걸린다.
async function deleteMessages(ids: string[]): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 3000))
  void ids
}

export function MessageToolbar({ selectedIds = [] }: { selectedIds?: string[] }) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function remove() {
    setPending(true)
    setError(null)
    try {
      await deleteMessages(selectedIds)
    } catch {
      setError('메시지를 삭제하지 못했다. 다시 시도해 주세요.')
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
        onPress={remove}
      />
      {error && <p role="alert">{error}</p>}
    </div>
  )
}
