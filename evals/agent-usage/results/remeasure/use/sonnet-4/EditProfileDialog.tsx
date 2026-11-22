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

// stub: 프로필 저장 API가 생기면 실제 호출로 바꾼다.
async function saveProfile(profile: { name: string; bio: string }): Promise<void> {
  void profile
  await new Promise((resolve) => setTimeout(resolve, 500))
}

export function EditProfileDialog() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [bio, setBio] = useState('')
  const [saving, setSaving] = useState(false)

  async function save() {
    setSaving(true)
    try {
      await saveProfile({ name, bio })
      setOpen(false)
    } finally {
      setSaving(false)
    }
  }

  return (
    <DialogTrigger open={open} onOpenChange={setOpen}>
      <Button>프로필 편집</Button>
      {/* 입력 중인 내용을 잃지 않도록 바깥을 눌러도 닫지 않는다. */}
      <Dialog closeOnInteractOutside={false}>
        <DialogTitle>프로필 편집</DialogTitle>
        <DialogDescription>다른 사람에게 보이는 이름과 소개를 바꾼다.</DialogDescription>
        <DialogBody>
          <TextField label="이름" name="name" value={name} onValueChange={setName} />
          <TextArea label="자기소개" name="bio" value={bio} onValueChange={setBio} />
        </DialogBody>
        <DialogFooter>
          <DialogClose>닫기</DialogClose>
          <Button pending={saving} pendingLabel="저장 중" onPress={() => void save()}>저장</Button>
        </DialogFooter>
      </Dialog>
    </DialogTrigger>
  )
}
