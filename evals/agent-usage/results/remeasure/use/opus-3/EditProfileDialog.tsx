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
import './screens.css'

interface Profile {
  name: string
  bio: string
}

/** 프로필을 저장한다. 서버 API가 생기기 전까지의 stub이다. */
async function saveProfile(profile: Profile): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 500))
  void profile
}

/** "프로필 편집" 버튼으로 여는 프로필 편집 창이다. 창 바깥을 눌러도 닫히지 않는다. */
export function EditProfileDialog() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [bio, setBio] = useState('')
  const [pending, setPending] = useState(false)

  async function handleSave() {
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
      {/* closeOnInteractOutside 기본값이 false라 바깥을 눌러도 입력 중인 내용이 유지된다. */}
      <Dialog>
        <DialogTitle>프로필 편집</DialogTitle>
        <DialogDescription>다른 사용자에게 보이는 이름과 자기소개를 바꿉니다.</DialogDescription>
        <DialogBody>
          <TextField label="이름" name="name" autoComplete="name" value={name} onValueChange={setName} />
          <TextArea label="자기소개" name="bio" value={bio} onValueChange={setBio} />
        </DialogBody>
        <DialogFooter>
          <DialogClose>닫기</DialogClose>
          <Button onPress={handleSave} pending={pending} pendingLabel="저장하는 중">
            저장
          </Button>
        </DialogFooter>
      </Dialog>
    </DialogTrigger>
  )
}
