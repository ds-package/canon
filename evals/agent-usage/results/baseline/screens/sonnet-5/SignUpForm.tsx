import { useState, type FormEvent } from 'react'
import { Button, Checkbox, TextField } from '@canon/react'

// Stub: replace with the real sign-up API call.
async function signUp(input: { email: string; password: string }): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 500))
  void input
}

export function SignUpForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [showAgreeError, setShowAgreeError] = useState(false)
  const [pending, setPending] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!agreed) {
      setShowAgreeError(true)
      return
    }
    setPending(true)
    setSubmitError(null)
    try {
      await signUp({ email, password })
    } catch {
      setSubmitError('가입하지 못했어요. 다시 시도해 주세요.')
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate>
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
        onCheckedChange={(next) => {
          setAgreed(next)
          if (next) setShowAgreeError(false)
        }}
        invalid={showAgreeError}
        errorMessage="이용약관에 동의해야 가입할 수 있어요."
      >
        이용약관에 동의합니다
      </Checkbox>
      {submitError && <p role="alert">{submitError}</p>}
      <Button type="submit" pending={pending} pendingLabel="가입 중">
        가입하기
      </Button>
    </form>
  )
}
