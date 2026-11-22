import { type FormEvent, useState } from 'react'
import { Button, Checkbox, TextField } from '@canon/react'

// Stub: replace with the real sign-up API call.
async function signUp(input: { email: string; password: string }): Promise<void> {
  void input
}

const TERMS_REQUIRED_MESSAGE = '이용약관에 동의해야 가입할 수 있습니다.'

export function SignUpForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [agreedToTerms, setAgreedToTerms] = useState(false)
  const [showTermsError, setShowTermsError] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!agreedToTerms) {
      setShowTermsError(true)
      return
    }
    setShowTermsError(false)
    setSubmitting(true)
    try {
      await signUp({ email, password })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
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
        checked={agreedToTerms}
        onCheckedChange={(next) => {
          setAgreedToTerms(next)
          if (next) setShowTermsError(false)
        }}
        invalid={showTermsError}
        errorMessage={TERMS_REQUIRED_MESSAGE}
      >
        이용약관에 동의합니다
      </Checkbox>
      <Button type="submit" pending={submitting} pendingLabel="가입 중">
        가입하기
      </Button>
    </form>
  )
}
