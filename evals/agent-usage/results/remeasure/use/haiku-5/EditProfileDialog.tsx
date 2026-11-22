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

// shortcut: 프로필 저장 API가 아직 없어 저장을 흉내 낸다.
async function saveProfile(input: { name: string; bio: string }): Promise<void> {
  void input
}

/**
 * 현재 화면 위에 뜨는 프로필 편집 창.
 * 창 바깥을 눌러도 닫히지 않으며, 입력값은 창을 닫아도 이 컴포넌트 상태에 남는다.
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
      <Dialog closeOnInteractOutside={false}>
        <DialogTitle>프로필 편집</DialogTitle>
        <DialogDescription>이름과 자기소개를 바꿀 수 있습니다.</DialogDescription>
        <DialogBody>
          <TextField label="이름" value={name} onValueChange={setName} />
          <TextArea label="자기소개" rows={4} value={bio} onValueChange={setBio} />
        </DialogBody>
        <DialogFooter>
          <DialogClose>닫기</DialogClose>
          <Button onPress={handleSave} pending={pending}>저장</Button>
        </DialogFooter>
      </Dialog>
    </DialogTrigger>
  )
}
