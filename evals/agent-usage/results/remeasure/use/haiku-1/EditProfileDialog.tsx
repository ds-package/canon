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

export interface ProfileDraft {
  name: string
  bio: string
}

/**
 * 프로필을 서버에 저장한다.
 * 아직 서버 API가 없어 아무 일도 하지 않는 stub이다.
 */
export async function saveProfile(_profile: ProfileDraft): Promise<void> {}

/**
 * "프로필 편집" 버튼으로 여는 창이다.
 * 창 바깥을 눌러도 닫히지 않도록 `closeOnInteractOutside`를 주지 않는다(기본값 false).
 * 저장이 끝나면 창을 닫는다.
 */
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
      <Dialog>
        <DialogTitle>프로필 편집</DialogTitle>
        <DialogDescription>이름과 자기소개를 바꿀 수 있습니다.</DialogDescription>
        <DialogBody>
          <TextField label="이름" name="name" value={name} onValueChange={setName} />
          <TextArea label="자기소개" name="bio" rows={4} value={bio} onValueChange={setBio} />
        </DialogBody>
        <DialogFooter>
          <DialogClose>닫기</DialogClose>
          <Button pending={pending} pendingLabel="저장 중" onPress={handleSave}>
            저장
          </Button>
        </DialogFooter>
      </Dialog>
    </DialogTrigger>
  )
}
