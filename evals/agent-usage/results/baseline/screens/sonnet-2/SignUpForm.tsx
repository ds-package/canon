import { useState } from 'react'
import { Button, Checkbox, TextField } from '@canon/react'
import './screens.css'

// stub: replace with the real sign-up API call.
async function signUp(input: { email: string; password: string }): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 500))
  void input
}

export function SignUpForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [termsError, setTermsError] = useState(false)
  const [pending, setPending] = useState(false)

  async function submit() {
    if (!agreed) {
      setTermsError(true)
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
    <form
      className="screen"
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        void submit()
      }}
    >
      <h1>회원가입</h1>
      <TextField label="이메일" type="email" autoComplete="email" required value={email} onValueChange={setEmail} />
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
        required
        invalid={termsError}
        errorMessage="이용약관에 동의해야 가입할 수 있습니다."
        onCheckedChange={(next) => {
          setAgreed(next)
          if (next) setTermsError(false)
        }}
      >
        이용약관에 동의합니다
      </Checkbox>
      <Button type="submit" pending={pending} pendingLabel="가입 중">
        가입하기
      </Button>
    </form>
  )
}
