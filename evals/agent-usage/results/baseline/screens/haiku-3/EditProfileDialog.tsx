import { useState } from 'react'
import {
  Button,
  Dialog,
  DialogBody,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
  TextArea,
  TextField,
} from '@canon/react'

// Stub: replace with the real profile save call.
async function saveProfile(name: string, bio: string): Promise<void> {
  void name
  void bio
}

export function EditProfileDialog() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [bio, setBio] = useState('')

  async function handleSave() {
    await saveProfile(name, bio)
    setOpen(false)
  }

  return (
    <DialogTrigger open={open} onOpenChange={setOpen}>
      <Button variant="secondary">프로필 편집</Button>
      <Dialog closeOnInteractOutside={false}>
        <DialogTitle>프로필 편집</DialogTitle>
        <DialogDescription>이름과 자기소개를 수정합니다.</DialogDescription>
        <DialogBody>
          <TextField label="이름" value={name} onValueChange={setName} />
          <TextArea label="자기소개" value={bio} onValueChange={setBio} rows={4} />
        </DialogBody>
        <DialogFooter>
          <DialogClose>닫기</DialogClose>
          <Button variant="primary" onPress={handleSave}>저장</Button>
        </DialogFooter>
      </Dialog>
    </DialogTrigger>
  )
}
