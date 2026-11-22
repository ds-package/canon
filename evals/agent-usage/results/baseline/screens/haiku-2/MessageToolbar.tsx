import { useRef, useState } from 'react'
import { TrashIcon } from '@phosphor-icons/react'
import { IconButton } from '@canon/react'

// shortcut: stub. 선택한 메시지 삭제 API가 생기면 이 함수를 실제 호출로 바꾼다.
// 지금은 서버 응답 시간을 흉내 내려고 2초 뒤에 끝난다.
function deleteSelectedMessages(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 2000))
}

export function MessageToolbar() {
  const [deleting, setDeleting] = useState(false)
  // 상태 갱신은 비동기라 연속 클릭을 막으려면 ref로 바로 확인한다.
  const deletingRef = useRef(false)

  async function handleDelete() {
    if (deletingRef.current) return
    deletingRef.current = true
    setDeleting(true)
    try {
      await deleteSelectedMessages()
    } finally {
      deletingRef.current = false
      setDeleting(false)
    }
  }

  return (
    <div role="toolbar" aria-label="메시지 도구">
      <IconButton
        icon={<TrashIcon size={18} />}
        aria-label="선택한 메시지 삭제"
        pending={deleting}
        pendingLabel="삭제 중"
        onPress={handleDelete}
      />
    </div>
  )
}
