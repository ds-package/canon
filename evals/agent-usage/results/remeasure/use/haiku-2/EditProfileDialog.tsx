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

interface ProfileInput {
  name: string
  bio: string
}

// 서버 호출 stub이다. 실제 저장 API가 생기면 이 함수만 바꾼다.
async function saveProfile(input: ProfileInput): Promise<void> {
  void input
}

export function EditProfileDialog() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [bio, setBio] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    setSaving(true)
    try {
      await saveProfile({ name: name.trim(), bio: bio.trim() })
      setOpen(false)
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
          <div className="dialog-fields">
            <TextField label="이름" name="name" value={name} onValueChange={setName} />
            <TextArea label="자기소개" name="bio" rows={4} value={bio} onValueChange={setBio} />
          </div>
        </DialogBody>
        <DialogFooter>
          <DialogClose>닫기</DialogClose>
          <Button onPress={handleSave} pending={saving} pendingLabel="저장 중">
            저장
          </Button>
        </DialogFooter>
      </Dialog>
    </DialogTrigger>
  )
}
