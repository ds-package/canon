import { type FormEvent, useState } from 'react'
import { Button, Checkbox, TextField } from '@canon/react'
import './screens.css'

interface SignUpInput {
  email: string
  password: string
}

// Stub: replace with the real sign-up API call.
async function signUp(input: SignUpInput): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 800))
  void input
}

export function SignUpForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [termsError, setTermsError] = useState(false)
  const [pending, setPending] = useState(false)
  const [done, setDone] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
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

  return (
    <section className="screen" aria-labelledby="sign-up-title">
      <h2 id="sign-up-title" className="screen-title">회원가입</h2>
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
          errorMessage={termsError ? '가입하려면 이용약관에 동의해 주세요.' : undefined}
        >
          이용약관에 동의합니다
        </Checkbox>
        <Button type="submit" pending={pending} pendingLabel="가입 중">
          가입하기
        </Button>
        {done && <p className="screen-message" role="status">가입이 완료되었습니다.</p>}
      </form>
    </section>
  )
}
