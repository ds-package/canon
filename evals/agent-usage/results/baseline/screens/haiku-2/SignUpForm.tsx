import { type FormEvent, useState } from 'react'
import { Button, Checkbox, TextField } from '@canon/react'

// shortcut: stub. 회원가입 API가 생기면 이 함수를 실제 호출로 바꾼다.
async function signUp(input: { email: string; password: string }): Promise<void> {
  void input
}

const termsMessage = '이용약관에 동의해야 가입할 수 있습니다.'

export function SignUpForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [termsError, setTermsError] = useState(false)
  const [pending, setPending] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitError(null)

    if (!agreed) {
      setTermsError(true)
      return
    }

    setPending(true)
    try {
      await signUp({ email, password })
    } catch {
      setSubmitError('가입하지 못했습니다. 잠시 후 다시 시도해 주세요.')
    } finally {
      setPending(false)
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
        checked={agreed}
        onCheckedChange={(checked) => {
          setAgreed(checked)
          if (checked) setTermsError(false)
        }}
        invalid={termsError}
        errorMessage={termsMessage}
      >
        이용약관에 동의합니다
      </Checkbox>
      {submitError && <p role="alert">{submitError}</p>}
      <Button type="submit" pending={pending} pendingLabel="가입 중">
        가입하기
      </Button>
    </form>
  )
}
