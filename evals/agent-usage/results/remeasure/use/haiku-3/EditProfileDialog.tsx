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

/**
 * 프로필을 서버에 저장한다.
 * stub: 서버 호출은 아직 없으며 항상 성공한다.
 */
async function saveProfile(profile: { name: string; bio: string }): Promise<void> {
  void profile
}

/**
 * "프로필 편집" 버튼으로 여는 창이다.
 * 바깥을 눌러도 닫히지 않아 입력 중인 내용이 사라지지 않는다. 닫기나 Escape로만 닫힌다.
 */
export function EditProfileDialog() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [bio, setBio] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    if (saving) return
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
      <Dialog closeOnInteractOutside={false} closeOnEscape>
        <DialogTitle>프로필 편집</DialogTitle>
        <DialogDescription>이름과 자기소개는 다른 사용자에게 보입니다.</DialogDescription>
        <DialogBody>
          <TextField label="이름" name="name" value={name} onValueChange={setName} />
          <TextArea
            label="자기소개"
            name="bio"
            rows={4}
            value={bio}
            onValueChange={setBio}
          />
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
