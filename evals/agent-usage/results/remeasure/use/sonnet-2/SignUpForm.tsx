import { useState, type FormEvent } from 'react'
import { Button, Checkbox, TextField } from '@canon/react'

// stub: 실제 회원가입 API로 교체한다.
async function signUp(email: string, password: string): Promise<void> {
  void email
  void password
  await new Promise((resolve) => setTimeout(resolve, 500))
}

export function SignUpForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [termsInvalid, setTermsInvalid] = useState(false)
  const [pending, setPending] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!agreed) {
      setTermsInvalid(true)
      return
    }
    setPending(true)
    try {
      await signUp(email, password)
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <h1>회원가입</h1>
      <TextField
        label="이메일"
        name="email"
        type="email"
        autoComplete="email"
        required
        value={email}
        onValueChange={setEmail}
      />
      <TextField
        label="비밀번호"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        value={password}
        onValueChange={setPassword}
      />
      <Checkbox
        name="terms"
        value="accepted"
        required
        checked={agreed}
        invalid={termsInvalid && !agreed}
        errorMessage="이용약관에 동의해 주세요."
        onCheckedChange={setAgreed}
      >
        이용약관에 동의합니다
      </Checkbox>
      <Button type="submit" pending={pending} pendingLabel="가입 중">
        가입하기
      </Button>
    </form>
  )
}
