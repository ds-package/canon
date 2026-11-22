import { useState } from 'react'
import { IconButton } from '@canon/react'
import { TrashIcon } from '@phosphor-icons/react'

// stub: 서버에 선택한 메시지의 삭제를 요청한다. 몇 초 걸린다.
async function deleteSelectedMessages(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 3000))
}

export function MessageToolbar() {
  const [pending, setPending] = useState(false)

  async function remove() {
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
        onPress={remove}
      />
    </div>
  )
}
