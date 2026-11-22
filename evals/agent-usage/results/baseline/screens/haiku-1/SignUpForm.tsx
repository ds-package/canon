import { type FormEvent, useState } from 'react'
import { Button, Checkbox, TextField } from '@canon/react'

// stub: 회원가입 서버 호출이 아직 없다.
async function signUp(_input: { email: string; password: string }): Promise<void> {}

const termsMessage = '이용약관에 동의해야 가입할 수 있어요.'

export function SignUpForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [agreedToTerms, setAgreedToTerms] = useState(false)
  const [termsError, setTermsError] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitError(null)

    if (!agreedToTerms) {
      setTermsError(termsMessage)
      return
    }
    setTermsError(null)

    setSubmitting(true)
    try {
      await signUp({ email, password })
    } catch {
      setSubmitError('가입하지 못했어요. 잠시 후 다시 시도해 주세요.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} aria-label="회원가입">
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
        checked={agreedToTerms}
        onCheckedChange={(checked) => {
          setAgreedToTerms(checked)
          if (checked) setTermsError(null)
        }}
        invalid={termsError !== null}
        errorMessage={termsError}
      >
        이용약관에 동의합니다
      </Checkbox>
      <Button type="submit" variant="primary" pending={submitting} pendingLabel="가입하는 중">
        가입하기
      </Button>
      {submitError && <p role="alert">{submitError}</p>}
    </form>
  )
}
