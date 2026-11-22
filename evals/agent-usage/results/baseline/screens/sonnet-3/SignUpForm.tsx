import { useState, type FormEvent } from 'react'
import { Button, Checkbox, TextField } from '@canon/react'

// stub: creates the account on the server.
async function signUp(input: { email: string; password: string }): Promise<void> {
  void input
  await new Promise((resolve) => setTimeout(resolve, 500))
}

export function SignUpForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [termsError, setTermsError] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    if (!agreed) {
      setTermsError(true)
      return
    }
    setError(null)
    setSubmitting(true)
    try {
      await signUp({ email, password })
      setDone(true)
    } catch {
      setError('가입하지 못했습니다. 다시 시도해 주세요.')
    } finally {
      setSubmitting(false)
    }
  }

  if (done) return <p role="status">가입이 완료되었습니다.</p>

  return (
    <form noValidate onSubmit={(event) => void handleSubmit(event)}>
      <h1>회원가입</h1>
      <TextField label="이메일" type="email" autoComplete="email" value={email} onValueChange={setEmail} />
      <TextField
        label="비밀번호"
        type="password"
        autoComplete="new-password"
        value={password}
        onValueChange={setPassword}
      />
      <Checkbox
        checked={agreed}
        invalid={termsError}
        errorMessage={termsError ? '이용약관에 동의해야 가입할 수 있습니다.' : undefined}
        onCheckedChange={(checked) => {
          setAgreed(checked)
          if (checked) setTermsError(false)
        }}
      >
        이용약관에 동의합니다
      </Checkbox>
      {error && <p role="alert">{error}</p>}
      <Button type="submit" pending={submitting} pendingLabel="가입 중">
        가입하기
      </Button>
    </form>
  )
}
