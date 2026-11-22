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

// stub: 프로필 저장 서버 호출이 아직 없다.
async function saveProfile(_profile: { name: string; bio: string }): Promise<void> {}

export function EditProfileDialog() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [bio, setBio] = useState('')
  const [saving, setSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  async function handleSave() {
    setSaving(true)
    setErrorMessage(null)
    try {
      await saveProfile({ name, bio })
      setOpen(false)
    } catch {
      setErrorMessage('저장하지 못했어요. 입력한 내용은 그대로 있어요.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <DialogTrigger open={open} onOpenChange={setOpen}>
      <Button variant="secondary">프로필 편집</Button>
      {/* 바깥을 눌러도 닫히지 않아 입력 중인 내용을 지키고, 닫기 버튼으로만 닫는다. */}
      <Dialog closeOnInteractOutside={false}>
        <DialogTitle>프로필 편집</DialogTitle>
        <DialogDescription>이름과 자기소개를 수정합니다.</DialogDescription>
        <DialogBody>
          <TextField label="이름" value={name} onValueChange={setName} />
          <TextArea label="자기소개" rows={4} value={bio} onValueChange={setBio} />
          {errorMessage && <p role="alert">{errorMessage}</p>}
        </DialogBody>
        <DialogFooter>
          <DialogClose>닫기</DialogClose>
          <Button variant="primary" pending={saving} pendingLabel="저장하는 중" onPress={handleSave}>
            저장
          </Button>
        </DialogFooter>
      </Dialog>
    </DialogTrigger>
  )
}
