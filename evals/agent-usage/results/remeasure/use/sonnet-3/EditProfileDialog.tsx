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

// stub: 프로필 저장 API가 생기면 교체한다.
async function saveProfile(input: { name: string; bio: string }): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 500))
  void input
}

export function EditProfileDialog() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [bio, setBio] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function save() {
    setPending(true)
    setError(null)
    try {
      await saveProfile({ name, bio })
      setOpen(false)
    } catch {
      setError('저장하지 못했다. 다시 시도해 주세요.')
    } finally {
      setPending(false)
    }
  }

  return (
    <DialogTrigger open={open} onOpenChange={setOpen}>
      <Button variant="secondary">프로필 편집</Button>
      {/* 입력 중인 내용을 잃지 않도록 바깥 클릭으로 닫지 않는다. */}
      <Dialog closeOnInteractOutside={false}>
        <DialogTitle>프로필 편집</DialogTitle>
        <DialogDescription>다른 사람에게 보이는 이름과 소개를 바꿉니다.</DialogDescription>
        <DialogBody>
          <TextField label="이름" value={name} onValueChange={setName} />
          <TextArea label="자기소개" value={bio} onValueChange={setBio} />
          {error && <p role="alert">{error}</p>}
        </DialogBody>
        <DialogFooter>
          <DialogClose>닫기</DialogClose>
          <Button pending={pending} pendingLabel="저장 중" onPress={save}>
            저장
          </Button>
        </DialogFooter>
      </Dialog>
    </DialogTrigger>
  )
}
