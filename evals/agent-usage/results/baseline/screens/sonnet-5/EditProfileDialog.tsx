import { useState, type FormEvent } from 'react'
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
async function saveProfile(profile: { name: string; bio: string }): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 500))
  void profile
}

const formId = 'edit-profile-form'

export function EditProfileDialog() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [bio, setBio] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setError(null)
    try {
      await saveProfile({ name, bio })
      setOpen(false)
    } catch {
      setError('저장하지 못했어요. 다시 시도해 주세요.')
    } finally {
      setPending(false)
    }
  }

  return (
    <DialogTrigger open={open} onOpenChange={setOpen}>
      <Button>프로필 편집</Button>
      {/* closeOnInteractOutside is false by default, so an outside click keeps typed input. */}
      <Dialog>
        <DialogTitle>프로필 편집</DialogTitle>
        <DialogDescription>다른 사람에게 보이는 이름과 소개를 바꿔요.</DialogDescription>
        <DialogBody>
          <form id={formId} onSubmit={onSubmit}>
            <TextField label="이름" value={name} onValueChange={setName} autoComplete="name" />
            <TextArea label="자기소개" value={bio} onValueChange={setBio} />
            {error && <p role="alert">{error}</p>}
          </form>
        </DialogBody>
        <DialogFooter>
          <DialogClose>닫기</DialogClose>
          <Button type="submit" form={formId} pending={pending} pendingLabel="저장 중">
            저장
          </Button>
        </DialogFooter>
      </Dialog>
    </DialogTrigger>
  )
}
