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

// 서버 호출 stub: 프로필 저장 API가 붙기 전까지 항상 성공한다.
async function saveProfile(input: { name: string; bio: string }): Promise<void> {
  void input
}

export function EditProfileDialog() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [bio, setBio] = useState('')

  const handleSave = async () => {
    await saveProfile({ name, bio })
    setOpen(false)
  }

  return (
    <DialogTrigger open={open} onOpenChange={setOpen}>
      <Button>프로필 편집</Button>
      <Dialog closeOnInteractOutside={false}>
        <DialogTitle>프로필 편집</DialogTitle>
        <DialogDescription>이름과 자기소개를 수정합니다.</DialogDescription>
        <DialogBody>
          <TextField label="이름" name="name" value={name} onValueChange={setName} />
          <TextArea label="자기소개" name="bio" rows={4} value={bio} onValueChange={setBio} />
        </DialogBody>
        <DialogFooter>
          <DialogClose>닫기</DialogClose>
          <Button onPress={() => void handleSave()}>저장</Button>
        </DialogFooter>
      </Dialog>
    </DialogTrigger>
  )
}
