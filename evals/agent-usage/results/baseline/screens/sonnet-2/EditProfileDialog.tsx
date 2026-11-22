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

// stub: replace with the real profile update API call.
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
      <Button>프로필 편집</Button>
      {/* closeOnInteractOutside stays false (default) so an outside click does not discard input. */}
      <Dialog>
        <DialogTitle>프로필 편집</DialogTitle>
        <DialogDescription>이름과 자기소개를 수정할 수 있습니다.</DialogDescription>
        <DialogBody>
          <TextField label="이름" value={name} onValueChange={setName} />
          <TextArea label="자기소개" value={bio} onValueChange={setBio} />
        </DialogBody>
        <DialogFooter>
          <DialogClose>닫기</DialogClose>
          <Button pending={pending} pendingLabel="저장 중" onPress={() => void save()}>
            저장
          </Button>
        </DialogFooter>
      </Dialog>
    </DialogTrigger>
  )
}
