import { useState, type FormEvent } from 'react'
import { Button, Checkbox, TextField } from '@canon/react'

/**
 * 회원가입 요청을 서버에 보낸다.
 * stub: 서버 호출은 아직 없으며 항상 성공한다.
 */
async function requestSignUp(input: { email: string; password: string }): Promise<void> {
  void input
}

/**
 * 이메일, 비밀번호, 이용약관 동의를 받아 가입하는 폼이다.
 * 약관에 동의하지 않으면 가입하지 않고 동의가 필요하다고 알려 준다.
 */
export function SignUpForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [showAgreeError, setShowAgreeError] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return

    if (!agreed) {
      setShowAgreeError(true)
      return
    }

    setSubmitting(true)
    try {
      await requestSignUp({ email, password })
      setDone(true)
    } finally {
      setSubmitting(false)
    }
  }

  if (done) {
    return (
      <main>
        <h1>가입이 완료되었습니다</h1>
      </main>
    )
  }

  return (
    <main>
      <h1>회원가입</h1>
      <form onSubmit={handleSubmit}>
        <TextField
          label="이메일"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onValueChange={setEmail}
        />
        <TextField
          label="비밀번호"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          value={password}
          onValueChange={setPassword}
        />
        <Checkbox
          checked={agreed}
          onCheckedChange={(next) => {
            setAgreed(next)
            if (next) setShowAgreeError(false)
          }}
          invalid={showAgreeError}
          errorMessage={showAgreeError ? '이용약관에 동의해야 가입할 수 있습니다.' : undefined}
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
