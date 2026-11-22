import { useState, type FormEvent } from 'react'
import { Button, Checkbox, TextField } from '@canon/react'

// stub: 회원가입 API가 아직 없다.
async function signUp(input: { email: string; password: string }): Promise<void> {
  void input
}

export function SignUpForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [errors, setErrors] = useState<{ email?: string; password?: string; terms?: string }>({})
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    // 약관에 동의하지 않으면 가입하지 않고 동의가 필요하다고 알려 준다.
    const nextErrors: typeof errors = {}
    if (!agreed) nextErrors.terms = '이용약관에 동의해야 가입할 수 있습니다.'
    if (email.trim() === '') nextErrors.email = '이메일을 입력해 주세요.'
    if (password === '') nextErrors.password = '비밀번호를 입력해 주세요.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      await signUp({ email: email.trim(), password })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} aria-label="회원가입">
      <TextField
        label="이메일"
        type="email"
        autoComplete="email"
        value={email}
        onValueChange={setEmail}
        invalid={errors.email !== undefined}
        errorMessage={errors.email}
      />
      <TextField
        label="비밀번호"
        type="password"
        autoComplete="new-password"
        value={password}
        onValueChange={setPassword}
        invalid={errors.password !== undefined}
        errorMessage={errors.password}
      />
      <Checkbox
        checked={agreed}
        onCheckedChange={(checked) => {
          setAgreed(checked)
          if (checked) setErrors((prev) => ({ ...prev, terms: undefined }))
        }}
        invalid={errors.terms !== undefined}
        errorMessage={errors.terms}
      >
        이용약관에 동의합니다
      </Checkbox>
      <Button type="submit" pending={submitting} pendingLabel="가입 중">
        가입하기
      </Button>
    </form>
  )
}
