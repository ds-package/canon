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

// Stub: replace with the real profile API call.
async function saveProfile(input: { name: string; bio: string }): Promise<void> {
  void input
  await new Promise((resolve) => setTimeout(resolve, 500))
}

export function EditProfileDialog() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [bio, setBio] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSave() {
    if (saving) return
    setError(null)
    setSaving(true)
    try {
      await saveProfile({ name, bio })
      setOpen(false)
    } catch {
      setError('저장하지 못했어요. 입력한 내용은 그대로 두었어요.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <DialogTrigger open={open} onOpenChange={setOpen}>
      <Button variant="secondary">프로필 편집</Button>
      <Dialog closeOnInteractOutside={false}>
        <DialogTitle>프로필 편집</DialogTitle>
        <DialogDescription>다른 사람에게 보이는 이름과 소개를 바꿀 수 있어요.</DialogDescription>
        <DialogBody>
          <TextField label="이름" value={name} onValueChange={setName} autoComplete="name" />
          <TextArea label="자기소개" value={bio} onValueChange={setBio} />
          {error && <p role="alert">{error}</p>}
        </DialogBody>
        <DialogFooter>
          <DialogClose>닫기</DialogClose>
          <Button pending={saving} pendingLabel="저장 중" onPress={() => void handleSave()}>
            저장
          </Button>
        </DialogFooter>
      </Dialog>
    </DialogTrigger>
  )
}
