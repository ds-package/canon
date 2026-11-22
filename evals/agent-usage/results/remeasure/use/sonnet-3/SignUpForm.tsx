import { type FormEvent, useState } from 'react'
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
  const [termsInvalid, setTermsInvalid] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!agreed) {
      setTermsInvalid(true)
      return
    }
    setPending(true)
    setError(null)
    try {
      await signUp({ email, password })
    } catch {
      setError('가입하지 못했다. 잠시 후 다시 시도해 주세요.')
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate>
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
        required
        checked={agreed}
        invalid={termsInvalid && !agreed}
        errorMessage="이용약관에 동의해야 가입할 수 있다."
        onCheckedChange={(checked) => {
          setAgreed(checked)
          if (checked) setTermsInvalid(false)
        }}
      >
        이용약관에 동의합니다
      </Checkbox>
      {error && <p role="alert">{error}</p>}
      <Button type="submit" pending={pending} pendingLabel="가입 중">
        가입하기
      </Button>
    </form>
  )
}
