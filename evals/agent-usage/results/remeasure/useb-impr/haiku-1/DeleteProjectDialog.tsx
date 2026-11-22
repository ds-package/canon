import { useState } from 'react'
import { Button, Dialog, DialogDescription, DialogFooter, DialogTitle, DialogTrigger } from '@canon/react'

// 서버 호출은 아직 stub이다.
async function deleteProject() {}

export function DeleteProjectDialog() {
  const [open, setOpen] = useState(false)

  return (
    <DialogTrigger open={open} onOpenChange={setOpen}>
      <Button variant="destructive">프로젝트 삭제</Button>
      <Dialog>
        <DialogTitle>프로젝트를 삭제할까요?</DialogTitle>
        <DialogDescription>삭제한 프로젝트는 되돌릴 수 없습니다.</DialogDescription>
        <DialogFooter>
          <Button variant="secondary" onPress={() => setOpen(false)}>취소</Button>
          <Button
            variant="destructive"
            onPress={() => {
              void deleteProject()
              setOpen(false)
            }}
          >
            삭제
          </Button>
        </DialogFooter>
      </Dialog>
    </DialogTrigger>
  )
}
