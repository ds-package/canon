import { useState } from 'react'
import {
  Button,
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogBody,
  DialogTitle,
  DialogTrigger,
  TextArea,
  TextField,
} from '@canon/react'

type Profile = { name: string; bio: string }

// 서버 연동 전 stub. 실제 구현에서는 프로필 저장 API를 호출하고 실패하면 예외를 던진다.
async function saveProfile(profile: Profile): Promise<void> {
  void profile
}

const initialProfile: Profile = { name: '', bio: '' }

export function EditProfileDialog() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState(initialProfile.name)
  const [bio, setBio] = useState(initialProfile.bio)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSave() {
    setError(null)
    setSaving(true)
    try {
      await saveProfile({ name, bio })
      setOpen(false)
    } catch {
      setError('프로필을 저장하지 못했습니다. 다시 시도해 주세요.')
    } finally {
      setSaving(false)
    }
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
          {error && <p role="alert">{error}</p>}
        </DialogBody>
        <DialogFooter>
          <DialogClose>닫기</DialogClose>
          <Button variant="primary" pending={saving} pendingLabel="저장 중" onPress={handleSave}>
            저장
          </Button>
        </DialogFooter>
      </Dialog>
    </DialogTrigger>
  )
}
