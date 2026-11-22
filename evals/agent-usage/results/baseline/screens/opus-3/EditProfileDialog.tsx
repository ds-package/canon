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

// Stub: replace with the real API call.
async function saveProfile(profile: Profile): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 800))
  void profile
}

export function EditProfileDialog() {
  const [profile, setProfile] = useState<Profile>({ name: '', bio: '' })
  const [draft, setDraft] = useState<Profile>(profile)
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  function handleOpenChange(next: boolean) {
    // Start each edit from the saved profile.
    if (next) setDraft(profile)
    setOpen(next)
  }

  async function handleSave() {
    setSaving(true)
    try {
      await saveProfile(draft)
      setProfile(draft)
      setOpen(false)
    } finally {
      setSaving(false)
    }
  }

  return (
    <DialogTrigger open={open} onOpenChange={handleOpenChange}>
      <Button variant="secondary">프로필 편집</Button>
      <Dialog closeOnInteractOutside={false}>
        <DialogClose aria-label="닫기" />
        <DialogTitle>프로필 편집</DialogTitle>
        <DialogDescription>다른 사람에게 보이는 이름과 소개를 바꿉니다.</DialogDescription>
        <DialogBody>
          <div className="screen-form">
            <TextField
              label="이름"
              name="name"
              autoComplete="name"
              value={draft.name}
              onValueChange={(name) => setDraft((current) => ({ ...current, name }))}
            />
            <TextArea
              label="자기소개"
              name="bio"
              value={draft.bio}
              onValueChange={(bio) => setDraft((current) => ({ ...current, bio }))}
            />
          </div>
        </DialogBody>
        <DialogFooter>
          <DialogClose>닫기</DialogClose>
          <Button onPress={handleSave} pending={saving} pendingLabel="저장하는 중">
            저장
          </Button>
        </DialogFooter>
      </Dialog>
    </DialogTrigger>
  )
}
