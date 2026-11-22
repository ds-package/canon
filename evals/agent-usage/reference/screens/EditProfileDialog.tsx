import { useState } from 'react'
import { Button, Dialog, DialogBody, DialogClose, DialogDescription, DialogFooter, DialogTitle, DialogTrigger, TextArea, TextField } from '@canon/react'
export function EditProfileDialog() {
  const [name, setName] = useState(''); const [bio, setBio] = useState('')
  return <DialogTrigger>
    <Button>프로필 편집</Button>
    <Dialog>
      <DialogTitle>프로필 편집</DialogTitle>
      <DialogDescription>변경 내용은 팔로워에게 보입니다.</DialogDescription>
      <DialogBody>
        <TextField label="이름" value={name} onValueChange={setName} />
        <TextArea label="자기소개" value={bio} onValueChange={setBio} />
      </DialogBody>
      <DialogFooter>
        <DialogClose>닫기</DialogClose>
        <Button onPress={() => {}}>저장</Button>
      </DialogFooter>
    </Dialog>
  </DialogTrigger>
}
