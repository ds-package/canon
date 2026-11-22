import { useState, type FormEvent } from 'react'
import { Button, Checkbox, TextField } from '@canon/react'
import './screens.css'

interface SignUpInput {
  email: string
  password: string
}

// 서버 호출 stub이다. 실제 가입 API가 생기면 이 함수만 바꾼다.
async function requestSignUp(input: SignUpInput): Promise<void> {
  void input
}

interface FormErrors {
  email?: string
  password?: string
  terms?: string
}

export function SignUpForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [completed, setCompleted] = useState(false)

  function validate(): FormErrors {
    const next: FormErrors = {}
    if (!agreed) next.terms = '이용약관에 동의해야 가입할 수 있습니다.'
    if (!email.trim()) next.email = '이메일을 입력해 주세요.'
    if (!password) next.password = '비밀번호를 입력해 주세요.'
    return next
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const next = validate()
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setSubmitting(true)
    try {
      await requestSignUp({ email: email.trim(), password })
      setCompleted(true)
    } finally {
      setSubmitting(false)
    }
  }

  if (completed) {
    return (
      <section className="screen">
        <h1>회원가입</h1>
        <p>가입이 완료되었습니다.</p>
      </section>
    )
  }

  return (
    <section className="screen">
      <h1>회원가입</h1>
      <form noValidate onSubmit={handleSubmit}>
        <TextField
          label="이메일"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onValueChange={(value) => {
            setEmail(value)
            setErrors((prev) => ({ ...prev, email: undefined }))
          }}
          invalid={Boolean(errors.email)}
          errorMessage={errors.email}
        />
        <TextField
          label="비밀번호"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          value={password}
          onValueChange={(value) => {
            setPassword(value)
            setErrors((prev) => ({ ...prev, password: undefined }))
          }}
          invalid={Boolean(errors.password)}
          errorMessage={errors.password}
        />
        <Checkbox
          name="terms"
          value="agreed"
          checked={agreed}
          onCheckedChange={(value) => {
            setAgreed(value)
            setErrors((prev) => ({ ...prev, terms: undefined }))
          }}
          invalid={Boolean(errors.terms)}
          errorMessage={errors.terms}
        >
          이용약관에 동의합니다
        </Checkbox>
        <div className="screen-actions">
          <Button type="submit" pending={submitting} pendingLabel="가입 중">
            가입하기
          </Button>
        </div>
      </form>
    </section>
  )
}
