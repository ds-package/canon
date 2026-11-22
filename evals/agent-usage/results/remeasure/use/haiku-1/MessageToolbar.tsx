import { useRef, useState } from 'react'
import { IconButton } from '@canon/react'
import { TrashIcon } from '@phosphor-icons/react'

/**
 * 선택한 메시지를 서버에서 지운다.
 * 아직 서버 API가 없다. 실제 요청 시간을 흉내 내려고 2초 뒤에 끝나는 stub이다.
 */
export async function deleteSelectedMessages(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 2000))
}

/**
 * 메시지 목록 위의 도구 막대다. 삭제 요청이 진행되는 동안 버튼은 진행 상태를 보여 주고 다시 눌리지 않는다.
 */
export function MessageToolbar() {
  const [deleting, setDeleting] = useState(false)
  // 같은 턴에 두 번 눌려도 한 번만 실행되도록 ref로도 막는다.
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
        variant="destructive"
        pending={deleting}
        pendingLabel="삭제 중"
        onPress={handleDelete}
      />
    </div>
  )
}
