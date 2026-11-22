import { useState, type FormEvent } from 'react'
import { Button, Checkbox, TextField } from '@canon/react'
import './screens.css'

interface SignUpRequest {
  email: string
  password: string
}

/** 회원가입을 요청한다. 서버 API가 생기기 전까지의 stub이다. */
async function signUp(request: SignUpRequest): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 500))
  void request
}

/** 회원가입 폼이다. 이용약관에 동의하지 않으면 가입을 요청하지 않는다. */
export function SignUpForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [pending, setPending] = useState(false)

  const emailMissing = submitted && !email.trim()
  const passwordMissing = submitted && !password
  const termsMissing = submitted && !termsAccepted

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    if (!email.trim() || !password || !termsAccepted) return

    setPending(true)
    try {
      await signUp({ email: email.trim(), password })
    } finally {
      setPending(false)
    }
  }

  return (
    // 브라우저 기본 검증 말풍선 대신 각 field의 errorMessage로 알린다.
    <form className="screen" noValidate onSubmit={handleSubmit} aria-labelledby="sign-up-title">
      <h1 id="sign-up-title">회원가입</h1>
      <TextField
        label="이메일"
        name="email"
        type="email"
        autoComplete="email"
        required
        value={email}
        onValueChange={setEmail}
        invalid={emailMissing}
        errorMessage={emailMissing ? '이메일을 입력해 주세요.' : undefined}
      />
      <TextField
        label="비밀번호"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        value={password}
        onValueChange={setPassword}
        invalid={passwordMissing}
        errorMessage={passwordMissing ? '비밀번호를 입력해 주세요.' : undefined}
      />
      <Checkbox
        name="terms"
        value="accepted"
        required
        checked={termsAccepted}
        onCheckedChange={setTermsAccepted}
        invalid={termsMissing}
        errorMessage={termsMissing ? '가입하려면 이용약관에 동의해야 합니다.' : undefined}
      >
        이용약관에 동의합니다
      </Checkbox>
      <Button type="submit" pending={pending} pendingLabel="가입하는 중">
        가입하기
      </Button>
    </form>
  )
}
