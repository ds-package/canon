import { useState, type FormEvent } from 'react'
import { Button, Checkbox, TextField } from '@canon/react'

// 서버 호출 stub: 회원가입 API가 붙기 전까지 항상 성공한다.
async function signUp(input: { email: string; password: string }): Promise<void> {
  void input
}

const TERMS_REQUIRED_MESSAGE = '이용약관에 동의해야 가입할 수 있습니다.'

export function SignUpForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [termsError, setTermsError] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return
    if (!agreed) {
      setTermsError(true)
      return
    }
    setTermsError(false)
    setSubmitting(true)
    try {
      await signUp({ email, password })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main>
      <h1>회원가입</h1>
      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '16px', maxWidth: '360px' }}>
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
            if (checked) setTermsError(false)
          }}
          invalid={termsError}
          errorMessage={termsError ? TERMS_REQUIRED_MESSAGE : undefined}
        >
          이용약관에 동의합니다
        </Checkbox>
        <Button type="submit" pending={submitting} pendingLabel="가입하는 중">
          가입하기
        </Button>
      </form>
    </main>
  )
}
