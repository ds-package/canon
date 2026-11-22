import { useRef, useState } from 'react'
import { IconButton } from '@canon/react'
import { Trash } from '@phosphor-icons/react'

/**
 * 선택한 메시지를 서버에서 지운다.
 * stub: 서버 호출을 흉내 내며 3초 뒤에 성공한다.
 */
function deleteSelectedMessages(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 3000)
  })
}

/**
 * 메시지 목록 위의 도구 막대다. 휴지통 버튼으로 선택한 메시지를 지운다.
 * 삭제 요청 중에는 진행 중임을 보여 주고, 다시 눌리지 않도록 막는다.
 */
export function MessageToolbar() {
  const [deleting, setDeleting] = useState(false)
  // 상태 갱신 전에 연속으로 들어온 클릭도 한 번만 처리하려고 ref로도 막는다.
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
        icon={<Trash aria-hidden size={18} />}
        aria-label="선택한 메시지 삭제"
        variant="quiet"
        pending={deleting}
        pendingLabel="삭제하는 중"
        onPress={handleDelete}
      />
    </div>
  )
}
