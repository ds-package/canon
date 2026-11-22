import { type FormEvent, useState } from 'react'
import { Button, Checkbox, TextField } from '@canon/react'
import './screens.css'

interface SignUpInput {
  email: string
  password: string
}

// stub: 회원가입 API가 생기면 교체한다.
async function signUp(input: SignUpInput): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 500))
  console.info('signed up', input.email)
}

export function SignUpForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [pending, setPending] = useState(false)

  const emailInvalid = submitted && !email.trim()
  const passwordInvalid = submitted && !password
  const termsInvalid = submitted && !termsAccepted

  // 오류 문구를 Canon field에 직접 보이기 위해 브라우저 기본 검증 대신 제출 시 직접 검사한다.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    if (!email.trim() || !password || !termsAccepted) return

    setPending(true)
    try {
      await signUp({ email, password })
    } finally {
      setPending(false)
    }
  }

  return (
    <form className="screen" noValidate onSubmit={handleSubmit} aria-labelledby="sign-up-title">
      <h2 className="screen-title" id="sign-up-title">회원가입</h2>
      <TextField
        label="이메일"
        name="email"
        type="email"
        autoComplete="email"
        required
        value={email}
        onValueChange={setEmail}
        invalid={emailInvalid}
        errorMessage={emailInvalid ? '이메일을 입력해 주세요.' : undefined}
      />
      <TextField
        label="비밀번호"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        value={password}
        onValueChange={setPassword}
        invalid={passwordInvalid}
        errorMessage={passwordInvalid ? '비밀번호를 입력해 주세요.' : undefined}
      />
      <Checkbox
        name="terms"
        value="accepted"
        required
        checked={termsAccepted}
        onCheckedChange={setTermsAccepted}
        invalid={termsInvalid}
        errorMessage={termsInvalid ? '가입하려면 이용약관에 동의해야 합니다.' : undefined}
      >
        이용약관에 동의합니다
      </Checkbox>
      <div className="screen-actions">
        <Button type="submit" pending={pending} pendingLabel="가입 중">
          가입하기
        </Button>
      </div>
    </form>
  )
}
