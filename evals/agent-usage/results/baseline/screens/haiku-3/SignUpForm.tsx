import { type FormEvent, useState } from 'react'
import { Button, Checkbox, TextField } from '@canon/react'

// Stub: replace with the real sign-up server call.
async function signUp(email: string, password: string): Promise<void> {
  void email
  void password
}

export function SignUpForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [agreedToTerms, setAgreedToTerms] = useState(false)
  const [showTermsError, setShowTermsError] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!agreedToTerms) {
      setShowTermsError(true)
      return
    }
    setShowTermsError(false)
    await signUp(email, password)
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <h1>회원가입</h1>
      <TextField
        label="이메일"
        type="email"
        value={email}
        onValueChange={setEmail}
        autoComplete="email"
        required
      />
      <TextField
        label="비밀번호"
        type="password"
        value={password}
        onValueChange={setPassword}
        autoComplete="new-password"
        required
      />
      <Checkbox
        checked={agreedToTerms}
        onCheckedChange={(checked) => {
          setAgreedToTerms(checked)
          if (checked) setShowTermsError(false)
        }}
        invalid={showTermsError}
        errorMessage="이용약관에 동의해야 가입할 수 있습니다."
      >
        이용약관에 동의합니다
      </Checkbox>
      <Button type="submit" variant="primary">가입하기</Button>
    </form>
  )
}
