import { useState, type FormEvent } from 'react'
import { Button, Checkbox, TextField } from '@canon/react'

// stub: 실제 회원가입 API로 교체한다.
async function signUp(input: { email: string; password: string }): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 500))
  void input
}

export function SignUpForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [termsInvalid, setTermsInvalid] = useState(false)
  const [pending, setPending] = useState(false)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!agreed) {
      setTermsInvalid(true)
      return
    }
    setPending(true)
    try {
      await signUp({ email, password })
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <h1>회원가입</h1>
      <TextField
        label="이메일"
        type="email"
        name="email"
        autoComplete="email"
        value={email}
        onValueChange={setEmail}
        required
      />
      <TextField
        label="비밀번호"
        type="password"
        name="password"
        autoComplete="new-password"
        value={password}
        onValueChange={setPassword}
        required
      />
      <Checkbox
        name="terms"
        value="accepted"
        checked={agreed}
        onCheckedChange={(v) => {
          setAgreed(v)
          if (v) setTermsInvalid(false)
        }}
        invalid={termsInvalid}
        errorMessage="이용약관에 동의해야 가입할 수 있습니다."
        required
      >
        이용약관에 동의합니다
      </Checkbox>
      <Button type="submit" pending={pending} pendingLabel="가입 중">
        가입하기
      </Button>
    </form>
  )
}
