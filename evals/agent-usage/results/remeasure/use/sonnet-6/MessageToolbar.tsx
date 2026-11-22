import { useState } from 'react'
import { IconButton } from '@canon/react'
import { TrashIcon } from '@phosphor-icons/react'

// stub: 메시지 삭제 API가 생기면 교체한다. 몇 초 걸린다.
async function deleteMessages(ids: string[]): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 3000))
  void ids
}

export function MessageToolbar({ selectedIds = [] }: { selectedIds?: string[] }) {
  const [pending, setPending] = useState(false)

  const remove = async () => {
    setPending(true)
    try {
      await deleteMessages(selectedIds)
    } finally {
      setPending(false)
    }
  }

  return (
    <div role="toolbar" aria-label="메시지 도구">
      <IconButton
        variant="quiet"
        icon={<TrashIcon />}
        aria-label="선택한 메시지 삭제"
        pending={pending}
        pendingLabel="삭제 중"
        disabled={selectedIds.length === 0}
        onPress={remove}
      />
    </div>
  )
}
