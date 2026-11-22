import { useState } from 'react'
import { Button, Checkbox, TextField } from '@canon/react'
export function SignUpForm() {
  const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [agree, setAgree] = useState(false); const [tried, setTried] = useState(false)
  return <form onSubmit={(e) => e.preventDefault()}>
    <TextField label="이메일" type="email" value={email} onValueChange={setEmail} />
    <TextField label="비밀번호" type="password" value={pw} onValueChange={setPw} />
    <Checkbox checked={agree} onCheckedChange={setAgree} required invalid={tried && !agree} errorMessage="약관에 동의해야 가입할 수 있습니다.">이용약관에 동의합니다</Checkbox>
    <Button type="submit" onPress={() => setTried(true)}>가입하기</Button>
  </form>
}
