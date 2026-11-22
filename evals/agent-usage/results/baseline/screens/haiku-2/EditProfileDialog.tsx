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

// shortcut: stub. 프로필 저장 API가 생기면 이 함수를 실제 호출로 바꾼다.
async function saveProfile(profile: { name: string; bio: string }): Promise<void> {
  void profile
}

export function EditProfileDialog() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [bio, setBio] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  async function handleSave() {
    setSaving(true)
    setSaveError(null)
    try {
      await saveProfile({ name, bio })
      setOpen(false)
    } catch {
      setSaveError('저장하지 못했습니다. 입력한 내용은 그대로 있습니다.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <DialogTrigger open={open} onOpenChange={setOpen}>
      <Button variant="secondary">프로필 편집</Button>
      <Dialog closeOnInteractOutside={false}>
        <DialogTitle>프로필 편집</DialogTitle>
        <DialogDescription>이름과 자기소개는 프로필에 공개됩니다.</DialogDescription>
        <DialogBody>
          <TextField label="이름" value={name} onValueChange={setName} />
          <TextArea label="자기소개" value={bio} onValueChange={setBio} rows={4} />
          {saveError && <p role="alert">{saveError}</p>}
        </DialogBody>
        <DialogFooter>
          <DialogClose>닫기</DialogClose>
          <Button pending={saving} pendingLabel="저장 중" onPress={handleSave}>
            저장
          </Button>
        </DialogFooter>
      </Dialog>
    </DialogTrigger>
  )
}
