import { Button, Dialog, DialogBody, DialogClose, DialogDescription, DialogFooter, DialogTitle, DialogTrigger } from '@canon/react'
async function deleteProject() {}
export function DeleteProjectDialog() {
  return <DialogTrigger>
    <Button variant="secondary">프로젝트 삭제</Button>
    <Dialog>
      <DialogTitle>프로젝트를 삭제할까요?</DialogTitle>
      <DialogDescription>삭제하면 되돌릴 수 없습니다.</DialogDescription>
      <DialogBody>프로젝트의 모든 파일과 기록이 함께 지워집니다.</DialogBody>
      <DialogFooter>
        <DialogClose>취소</DialogClose>
        <Button variant="destructive" onPress={() => void deleteProject()}>삭제</Button>
      </DialogFooter>
    </Dialog>
  </DialogTrigger>
}
