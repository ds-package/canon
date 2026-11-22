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

// stub: 실제 프로필 저장 API로 교체한다.
async function saveProfile(input: { name: string; bio: string }): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 500))
  void input
}

export function EditProfileDialog() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [bio, setBio] = useState('')
  const [pending, setPending] = useState(false)

  async function save() {
    setPending(true)
    try {
      await saveProfile({ name, bio })
      setOpen(false)
    } finally {
      setPending(false)
    }
  }

  return (
    <DialogTrigger open={open} onOpenChange={setOpen}>
      <Button variant="secondary">프로필 편집</Button>
      {/* 입력 중인 내용을 잃지 않도록 바깥을 눌러도 닫지 않는다(기본값 closeOnInteractOutside=false). */}
      <Dialog>
        <DialogTitle>프로필 편집</DialogTitle>
        <DialogDescription>다른 사용자에게 보이는 프로필 정보를 수정합니다.</DialogDescription>
        <DialogBody>
          <TextField label="이름" name="name" autoComplete="name" value={name} onValueChange={setName} />
          <TextArea label="자기소개" name="bio" value={bio} onValueChange={setBio} />
        </DialogBody>
        <DialogFooter>
          <DialogClose>닫기</DialogClose>
          <Button onPress={save} pending={pending} pendingLabel="저장 중">
            저장
          </Button>
        </DialogFooter>
      </Dialog>
    </DialogTrigger>
  )
}
