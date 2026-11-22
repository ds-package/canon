import { useState, type FormEvent } from 'react'
import { Button, Checkbox, TextField } from '@canon/react'
import './screens.css'

interface SignUpRequest {
  email: string
  password: string
}

/** 회원가입을 요청한다. 서버 API가 생기기 전까지 쓰는 stub이다. */
async function signUp(request: SignUpRequest): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 800))
  void request
}

export function SignUpForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [termsInvalid, setTermsInvalid] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [completed, setCompleted] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!termsAccepted) {
      setTermsInvalid(true)
      return
    }
    setSubmitting(true)
    try {
      await signUp({ email, password })
      setCompleted(true)
    } finally {
      setSubmitting(false)
    }
  }

  function handleTermsChange(checked: boolean) {
    setTermsAccepted(checked)
    if (checked) setTermsInvalid(false)
  }

  return (
    <form className="screen" onSubmit={handleSubmit} aria-labelledby="sign-up-title">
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
          checked={termsAccepted}
          onCheckedChange={handleTermsChange}
          invalid={termsInvalid}
          errorMessage={termsInvalid ? '가입하려면 이용약관에 동의해 주세요.' : undefined}
        >
          이용약관에 동의합니다
        </Checkbox>
      </div>
      <div className="screen-actions">
        <Button type="submit" pending={submitting} pendingLabel="가입하는 중">
          가입하기
        </Button>
      </div>
      {completed && (
        <p className="screen-message" role="status">가입이 완료되었습니다.</p>
      )}
    </form>
  )
}
