import { useState, type FormEvent } from 'react'
import { Button, Checkbox, TextField } from '@canon/react'

// stub: 회원가입 API가 생기면 실제 호출로 바꾼다.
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

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!agreed) {
      setTermsError(true)
      return
    }
    setSubmitting(true)
    try {
      await signUp({ email, password })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={(event) => void onSubmit(event)} noValidate>
      <h2>회원가입</h2>
      <TextField
        label="이메일"
        name="email"
        type="email"
        autoComplete="email"
        value={email}
        onValueChange={setEmail}
      />
      <TextField
        label="비밀번호"
        name="password"
        type="password"
        autoComplete="new-password"
        value={password}
        onValueChange={setPassword}
      />
      <Checkbox
        name="terms"
        value="accepted"
        checked={agreed}
        onCheckedChange={(next) => {
          setAgreed(next)
          if (next) setTermsError(false)
        }}
        invalid={termsError}
        errorMessage={termsError ? '이용약관에 동의해야 가입할 수 있다.' : undefined}
      >
        이용약관에 동의합니다
      </Checkbox>
      <Button type="submit" pending={submitting} pendingLabel="가입 중">가입하기</Button>
    </form>
  )
}
