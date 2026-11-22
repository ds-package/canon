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
async function saveProfile(name: string, bio: string): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 500))
  void name
  void bio
}

export function EditProfileDialog() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [bio, setBio] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSave() {
    setPending(true)
    setError(null)
    try {
      await saveProfile(name, bio)
      setOpen(false)
    } catch {
      setError('저장하지 못했습니다. 다시 시도해 주세요.')
    } finally {
      setPending(false)
    }
  }

  return (
    <DialogTrigger open={open} onOpenChange={setOpen}>
      <Button variant="secondary">프로필 편집</Button>
      {/* Outside clicks must not close the dialog (closeOnInteractOutside defaults to false). */}
      <Dialog>
        <DialogTitle>프로필 편집</DialogTitle>
        <DialogDescription>이름과 자기소개를 수정합니다.</DialogDescription>
        <DialogBody>
          <TextField label="이름" name="name" value={name} onValueChange={setName} />
          <TextArea label="자기소개" name="bio" value={bio} onValueChange={setBio} />
          {error && <p role="alert">{error}</p>}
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
