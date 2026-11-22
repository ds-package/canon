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

// Stub: replace with the real profile update API call.
async function saveProfile(profile: Profile): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 800))
  void profile
}

export function EditProfileDialog() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [bio, setBio] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSave() {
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
      <Button variant="secondary">프로필 편집</Button>
      {/* Outside clicks must not discard in-progress edits. */}
      <Dialog closeOnInteractOutside={false}>
        <DialogClose aria-label="닫기" />
        <DialogTitle>프로필 편집</DialogTitle>
        <DialogDescription>다른 사용자에게 보이는 이름과 자기소개를 바꾼다.</DialogDescription>
        <DialogBody>
          <div className="screen-form">
            <TextField label="이름" name="name" autoComplete="name" value={name} onValueChange={setName} />
            <TextArea label="자기소개" name="bio" rows={4} value={bio} onValueChange={setBio} />
          </div>
        </DialogBody>
        <DialogFooter>
          <DialogClose>닫기</DialogClose>
          <Button onPress={() => void handleSave()} pending={saving} pendingLabel="저장 중">
            저장
          </Button>
        </DialogFooter>
      </Dialog>
    </DialogTrigger>
  )
}
