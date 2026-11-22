import { type FormEvent, useState } from 'react'
import { Button, Checkbox, TextField } from '@canon/react'
import './screens.css'

interface SignUpInput {
  email: string
  password: string
}

// Stub: replace with the real API call.
async function signUp(input: SignUpInput): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 800))
  void input
}

export function SignUpForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [termsError, setTermsError] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!agreed) {
      setTermsError(true)
      return
    }
    setSubmitting(true)
    try {
      await signUp({ email, password })
      setDone(true)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="screen" aria-labelledby="sign-up-title">
      <h1 id="sign-up-title" className="screen-title">회원가입</h1>
      <form className="screen-form" onSubmit={handleSubmit}>
        <TextField
          label="이메일"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onValueChange={setEmail}
        />
        <TextField
          label="비밀번호"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          value={password}
          onValueChange={setPassword}
        />
        <Checkbox
          name="terms"
          value="accepted"
          checked={agreed}
          onCheckedChange={(checked) => {
            setAgreed(checked)
            if (checked) setTermsError(false)
          }}
          invalid={termsError}
          errorMessage="가입하려면 이용약관에 동의해 주세요."
        >
          이용약관에 동의합니다
        </Checkbox>
        <Button type="submit" pending={submitting} pendingLabel="가입하는 중">
          가입하기
        </Button>
      </form>
      {done && <p className="screen-status" role="status">가입이 완료되었습니다.</p>}
    </section>
  )
}
