import { type FormEvent, useState } from 'react'
import { Button, Checkbox, TextField } from '@canon/react'
import './screens.css'

interface SignUpInput {
  email: string
  password: string
}

// Stub: replace with the real sign-up API.
async function signUp(input: SignUpInput): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 500))
  void input
}

export function SignUpForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [termsInvalid, setTermsInvalid] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!termsAccepted) {
      setTermsInvalid(true)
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
    // noValidate keeps validation messages in Canon errorMessage instead of browser bubbles.
    <form className="screen" onSubmit={handleSubmit} noValidate aria-labelledby="sign-up-title">
      <h1 id="sign-up-title" className="screen-title">회원가입</h1>
      <div className="screen-stack">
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
          required
          checked={termsAccepted}
          onCheckedChange={(checked) => {
            setTermsAccepted(checked)
            if (checked) setTermsInvalid(false)
          }}
          invalid={termsInvalid}
          errorMessage="가입하려면 이용약관에 동의해 주세요."
        >
          이용약관에 동의합니다
        </Checkbox>
      </div>
      <div className="screen-actions">
        <Button type="submit" pending={submitting} pendingLabel="가입 중">
          가입하기
        </Button>
      </div>
    </form>
  )
}
