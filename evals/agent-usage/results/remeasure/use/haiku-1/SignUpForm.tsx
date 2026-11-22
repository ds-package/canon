import { useState, type FormEvent } from 'react'
import { Button, Checkbox, TextField } from '@canon/react'

export interface SignUpInput {
  email: string
  password: string
}

/**
 * 회원가입 요청을 서버에 보낸다.
 * 아직 서버 API가 없어 아무 일도 하지 않는 stub이다.
 */
export async function signUp(_input: SignUpInput): Promise<void> {}

/**
 * 회원가입 폼이다. 이용약관에 동의하지 않으면 가입 요청을 보내지 않고 동의가 필요하다고 알린다.
 */
export function SignUpForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [agreementError, setAgreementError] = useState(false)
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!agreed) {
      setAgreementError(true)
      return
    }
    setPending(true)
    try {
      await signUp({ email, password })
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} aria-labelledby="sign-up-title">
      <h1 id="sign-up-title">회원가입</h1>
      <TextField
        label="이메일"
        type="email"
        name="email"
        autoComplete="email"
        required
        value={email}
        onValueChange={setEmail}
      />
      <TextField
        label="비밀번호"
        type="password"
        name="password"
        autoComplete="new-password"
        required
        value={password}
        onValueChange={setPassword}
      />
      <Checkbox
        checked={agreed}
        onCheckedChange={(checked) => {
          setAgreed(checked)
          if (checked) setAgreementError(false)
        }}
        invalid={agreementError}
        errorMessage={agreementError ? '이용약관에 동의해야 가입할 수 있습니다.' : undefined}
      >
        이용약관에 동의합니다
      </Checkbox>
      <Button type="submit" pending={pending} pendingLabel="가입 중">
        가입하기
      </Button>
    </form>
  )
}
