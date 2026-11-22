import { useState, type FormEvent } from 'react'
import { Button, Select, SelectItem, TextArea } from '@canon/react'

// stub: sends the support request to the server.
async function sendSupportRequest(input: { category: string; message: string }): Promise<void> {
  void input
  await new Promise((resolve) => setTimeout(resolve, 500))
}

export function SupportRequestForm() {
  const [category, setCategory] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    if (!category || !message.trim()) {
      setError('문의 유형과 내용을 입력해 주세요.')
      return
    }
    setError(null)
    setSubmitting(true)
    try {
      await sendSupportRequest({ category, message })
      setDone(true)
    } catch {
      setError('문의를 보내지 못했습니다. 다시 시도해 주세요.')
    } finally {
      setSubmitting(false)
    }
  }

  if (done) return <p role="status">문의가 접수되었습니다.</p>

  return (
    <form noValidate onSubmit={(event) => void handleSubmit(event)}>
      <h1>고객 문의</h1>
      <Select label="문의 유형" placeholder="유형을 선택하세요" value={category} onValueChange={setCategory}>
        <SelectItem id="delivery">배송</SelectItem>
        <SelectItem id="payment">결제</SelectItem>
        <SelectItem id="account">계정</SelectItem>
        <SelectItem id="other">기타</SelectItem>
      </Select>
      <TextArea label="내용" rows={6} value={message} onValueChange={setMessage} />
      {error && <p role="alert">{error}</p>}
      <Button type="submit" pending={submitting} pendingLabel="보내는 중">
        보내기
      </Button>
    </form>
  )
}
