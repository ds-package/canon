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

/** 프로필을 서버에 저장한다. 서버 API가 생기기 전까지 쓰는 stub이다. */
async function saveProfile(profile: Profile): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 600))
  void profile
}

export function EditProfileDialog() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [bio, setBio] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSave() {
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
      {/* 입력 중인 내용을 잃지 않도록 바깥을 눌러도 닫지 않는다(closeOnInteractOutside 기본값 false). */}
      <Dialog closeOnInteractOutside={false}>
        <DialogClose aria-label="닫기" />
        <DialogTitle>프로필 편집</DialogTitle>
        <DialogDescription>다른 사용자에게 보이는 이름과 자기소개를 바꿉니다.</DialogDescription>
        <DialogBody>
          <div className="screen-stack">
            <TextField
              label="이름"
              name="name"
              autoComplete="name"
              value={name}
              onValueChange={setName}
            />
            <TextArea
              label="자기소개"
              name="bio"
              value={bio}
              onValueChange={setBio}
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
