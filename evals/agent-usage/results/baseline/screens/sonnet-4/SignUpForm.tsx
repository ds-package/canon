import { useState, type FormEvent } from 'react'
import { Button, Checkbox, TextField } from '@canon/react'

// Stub: replace with the real sign-up API call.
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
  const [formError, setFormError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    if (!agreed) {
      setTermsError(true)
      return
    }
    setFormError(null)
    setSubmitting(true)
    try {
      await signUp({ email, password })
      setDone(true)
    } catch {
      setFormError('가입하지 못했어요. 잠시 후 다시 시도해 주세요.')
    } finally {
      setSubmitting(false)
    }
  }

  if (done) return <p role="status">가입이 완료되었어요.</p>

  return (
    <form onSubmit={(event) => void handleSubmit(event)} noValidate>
      <h1>회원가입</h1>
      <TextField
        label="이메일"
        type="email"
        autoComplete="email"
        required
        value={email}
        onValueChange={setEmail}
      />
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
        onCheckedChange={(checked) => {
          setAgreed(checked)
          if (checked) setTermsError(false)
        }}
        invalid={termsError}
        errorMessage="이용약관에 동의해야 가입할 수 있어요."
      >
        이용약관에 동의합니다
      </Checkbox>
      {formError && <p role="alert">{formError}</p>}
      <Button type="submit" pending={submitting} pendingLabel="가입 중">
        가입하기
      </Button>
    </form>
  )
}
