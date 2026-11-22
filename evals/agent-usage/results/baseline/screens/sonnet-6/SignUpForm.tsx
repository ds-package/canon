import { useState, type FormEvent } from 'react'
import { Button, Checkbox, TextField } from '@canon/react'

// Stub: replace with the real sign-up API call.
async function signUp(email: string, password: string): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 500))
  void email
  void password
}

export function SignUpForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [termsError, setTermsError] = useState(false)
  const [pending, setPending] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    if (!agreed) {
      setTermsError(true)
      return
    }
    setPending(true)
    setSubmitError(null)
    try {
      await signUp(email, password)
    } catch {
      setSubmitError('가입하지 못했습니다. 다시 시도해 주세요.')
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <h1>회원가입</h1>
      <TextField
        label="이메일"
        type="email"
        name="email"
        autoComplete="email"
        value={email}
        onValueChange={setEmail}
      />
      <TextField
        label="비밀번호"
        type="password"
        name="password"
        autoComplete="new-password"
        value={password}
        onValueChange={setPassword}
      />
      <Checkbox
        name="terms"
        value="accepted"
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
      {submitError && <p role="alert">{submitError}</p>}
    </form>
  )
}
