import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button, Checkbox, TextField } from '@canon/react'

// 서버 연동 전 stub. 실제 구현에서는 가입 API를 호출하고 실패하면 예외를 던진다.
async function signUp(input: { email: string; password: string }): Promise<void> {
  void input
}

export function SignUpForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [showAgreementError, setShowAgreementError] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage(null)
    if (!agreed) {
      setShowAgreementError(true)
      return
    }
    setShowAgreementError(false)
    setSubmitting(true)
    try {
      await signUp({ email, password })
      setMessage('가입이 완료되었습니다.')
    } catch {
      setMessage('가입하지 못했습니다. 다시 시도해 주세요.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main>
      <h1>회원가입</h1>
      <form onSubmit={handleSubmit}>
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
            if (checked) setShowAgreementError(false)
          }}
          invalid={showAgreementError}
          errorMessage={showAgreementError ? '이용약관에 동의해야 가입할 수 있습니다.' : undefined}
        >
          이용약관에 동의합니다
        </Checkbox>
        <Button type="submit" variant="primary" pending={submitting} pendingLabel="가입 중">
          가입하기
        </Button>
      </form>
      {message && <p role="status">{message}</p>}
    </main>
  )
}
