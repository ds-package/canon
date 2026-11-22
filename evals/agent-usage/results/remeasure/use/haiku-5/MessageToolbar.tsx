import { useRef, useState } from 'react'
import { IconButton } from '@canon/react'
import { TrashIcon } from '@phosphor-icons/react'

// shortcut: 선택한 메시지 삭제 API가 아직 없어 약 2초 걸리는 요청을 흉내 낸다.
async function deleteSelectedMessages(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 2000))
}

/**
 * 메시지 목록 위의 도구 막대. 삭제 요청이 끝날 때까지 버튼을 진행 중 상태로 두고 다시 누르지 못하게 한다.
 * ref로도 막아서 상태 갱신 전에 두 번 눌려도 요청은 한 번만 나간다.
 */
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
        icon={<TrashIcon aria-hidden size={20} />}
        aria-label="선택한 메시지 삭제"
        pending={deleting}
        pendingLabel="삭제 중"
        onPress={handleDelete}
      />
    </div>
  )
}
