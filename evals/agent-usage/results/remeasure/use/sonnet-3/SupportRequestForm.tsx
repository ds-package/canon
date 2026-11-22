import { type FormEvent, useState } from 'react'
import { Button, RadioGroup, RadioOption, TextArea } from '@canon/react'

// stub: 문의 접수 API가 생기면 교체한다.
async function submitSupportRequest(input: { category: string; message: string }): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 500))
  void input
}

export function SupportRequestForm() {
  const [category, setCategory] = useState('delivery')
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setError(null)
    try {
      await submitSupportRequest({ category, message })
      setMessage('')
    } catch {
      setError('문의를 보내지 못했다. 다시 시도해 주세요.')
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={submit}>
      <h1>고객 문의</h1>
      <RadioGroup label="문의 유형" value={category} onValueChange={setCategory}>
        <RadioOption value="delivery">배송</RadioOption>
        <RadioOption value="payment">결제</RadioOption>
        <RadioOption value="account">계정</RadioOption>
        <RadioOption value="other">기타</RadioOption>
      </RadioGroup>
      <TextArea label="내용" required rows={6} value={message} onValueChange={setMessage} />
      {error && <p role="alert">{error}</p>}
      <Button type="submit" pending={pending} pendingLabel="보내는 중">
        보내기
      </Button>
    </form>
  )
}
