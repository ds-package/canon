import { useState, type FormEvent } from 'react'
import { Button, Checkbox, TextField } from '@canon/react'

// stub: 서버 가입 API가 생기면 교체한다.
async function signUp(input: { email: string; password: string }): Promise<void> {
  void input
}

export function SignUpForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [agreedToTerms, setAgreedToTerms] = useState(false)
  const [termsError, setTermsError] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!agreedToTerms) {
      setTermsError(true)
      return
    }
    setTermsError(false)
    setSubmitting(true)
    try {
      await signUp({ email, password })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main>
      <h1>회원가입</h1>
      <form onSubmit={handleSubmit}>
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
          onCheckedChange={(checked) => {
            setAgreedToTerms(checked)
            if (checked) setTermsError(false)
          }}
          invalid={termsError}
          errorMessage={termsError ? '이용약관에 동의해야 가입할 수 있습니다.' : undefined}
        >
          이용약관에 동의합니다
        </Checkbox>
        <Button type="submit" variant="primary" pending={submitting} pendingLabel="가입 중">
          가입하기
        </Button>
      </form>
    </main>
  )
}
