import { type FormEvent, useState } from 'react'
import { Button, Checkbox, TextField } from '@canon/react'

// Stub: replace with the real server call.
async function signUp(input: { email: string; password: string }): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 500))
  void input
}

export function SignUpForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [termsError, setTermsError] = useState(false)
  const [pending, setPending] = useState(false)
  const [done, setDone] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!agreed) {
      setTermsError(true)
      return
    }
    setPending(true)
    try {
      await signUp({ email, password })
      setDone(true)
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <h1>회원가입</h1>
      <TextField
        label="이메일"
        type="email"
        name="email"
        autoComplete="email"
        required
        value={email}
        onValueChange={setEmail}
      />
      <TextField
        label="비밀번호"
        type="password"
        name="password"
        autoComplete="new-password"
        required
        value={password}
        onValueChange={setPassword}
      />
      <Checkbox
        checked={agreed}
        onCheckedChange={(v) => {
          setAgreed(v)
          if (v) setTermsError(false)
        }}
        invalid={termsError}
        errorMessage="이용약관에 동의해야 가입할 수 있습니다."
      >
        이용약관에 동의합니다
      </Checkbox>
      <Button type="submit" pending={pending} pendingLabel="가입 중">
        가입하기
      </Button>
      {done && <p role="status">가입이 완료되었습니다.</p>}
    </form>
  )
}
