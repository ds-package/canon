import { useState, type FormEvent } from 'react'
import { Button, Checkbox, TextField } from '@canon/react'

// shortcut: 회원가입 API가 아직 없어 호출을 흉내 낸다.
async function requestSignUp(input: { email: string; password: string }): Promise<void> {
  void input
}

const TERMS_ERROR = '이용약관에 동의해야 가입할 수 있습니다.'

/**
 * 이메일, 비밀번호, 이용약관 동의로 가입하는 폼.
 * 약관에 동의하지 않으면 안내만 보여 주고 가입 요청을 보내지 않는다.
 */
export function SignUpForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [agreedToTerms, setAgreedToTerms] = useState(false)
  const [showTermsError, setShowTermsError] = useState(false)
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!agreedToTerms) {
      setShowTermsError(true)
      return
    }
    setShowTermsError(false)
    setPending(true)
    try {
      await requestSignUp({ email, password })
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} aria-labelledby="signup-title">
      <h1 id="signup-title">회원가입</h1>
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
          if (checked) setShowTermsError(false)
        }}
        invalid={showTermsError}
        errorMessage={showTermsError ? TERMS_ERROR : undefined}
      >
        이용약관에 동의합니다
      </Checkbox>
      <Button type="submit" pending={pending}>가입하기</Button>
    </form>
  )
}
