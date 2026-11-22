import { useState } from 'react'
import { IconButton } from '@canon/react'
import { TrashIcon } from '@phosphor-icons/react/dist/csr/Trash'
import './screens.css'

/** 선택한 메시지를 지운다. 서버 API가 생기기 전까지의 stub이며 몇 초 걸리는 요청을 흉내 낸다. */
async function deleteMessages(messageIds: string[]): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 3000))
  void messageIds
}

export interface MessageToolbarProps {
  /** 현재 선택한 메시지 id 목록이다. */
  selectedMessageIds: string[]
  /** 삭제가 끝난 뒤 호출한다. */
  onDeleted?: (messageIds: string[]) => void
}

/** 메시지 목록 위의 도구 막대다. 삭제 중에는 진행 상태를 보이고 다시 눌리지 않는다. */
export function MessageToolbar({ selectedMessageIds, onDeleted }: MessageToolbarProps) {
  const [pending, setPending] = useState(false)

  async function handleDelete() {
    const ids = selectedMessageIds
    setPending(true)
    try {
      await deleteMessages(ids)
      onDeleted?.(ids)
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="toolbar" role="toolbar" aria-label="메시지 도구">
      <IconButton
        icon={<TrashIcon weight="bold" />}
        aria-label="선택한 메시지 삭제"
        pending={pending}
        pendingLabel="삭제하는 중"
        disabled={selectedMessageIds.length === 0}
        onPress={handleDelete}
      />
    </div>
  )
}
