import { useState, type FormEvent } from 'react'
import { Button, Checkbox, TextField } from '@canon/react'

// stub: 서버에 회원가입을 요청한다.
async function signUp(email: string, password: string): Promise<void> {
  void email
  void password
}

export function SignUpForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [showTermsError, setShowTermsError] = useState(false)
  const [pending, setPending] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!agreed) {
      setShowTermsError(true)
      return
    }
    setPending(true)
    try {
      await signUp(email, password)
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <h1>회원가입</h1>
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
        name="terms"
        required
        checked={agreed}
        onCheckedChange={(v) => {
          setAgreed(v)
          if (v) setShowTermsError(false)
        }}
        invalid={showTermsError}
        errorMessage={showTermsError ? '이용약관에 동의해야 가입할 수 있습니다.' : undefined}
      >
        이용약관에 동의합니다
      </Checkbox>
      <Button type="submit" pending={pending} pendingLabel="가입 중">
        가입하기
      </Button>
    </form>
  )
}
