import { useState, type FormEvent } from 'react'
import { Button, Checkbox, TextField } from '@canon/react'

// stub: 회원가입 API가 생기면 교체한다.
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

  const submit = async (event: FormEvent) => {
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

  if (done) return <p role="status">가입이 완료되었습니다.</p>

  return (
    <form onSubmit={submit} style={{ display: 'grid', gap: 16, maxWidth: 400 }}>
      <h1>회원가입</h1>
      <TextField label="이메일" type="email" autoComplete="email" required value={email} onValueChange={setEmail} />
      <TextField
        label="비밀번호"
        type="password"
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
        errorMessage="가입하려면 이용약관에 동의해야 합니다."
      >
        이용약관에 동의합니다
      </Checkbox>
      <Button type="submit" pending={pending} pendingLabel="가입 중">
        가입하기
      </Button>
    </form>
  )
}
