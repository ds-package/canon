import { useState, type FormEvent } from 'react'
import { Button, Select, SelectItem, TextArea } from '@canon/react'

// Stub: replace with the real support API call.
async function sendSupportRequest(category: string, message: string): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 500))
  void category
  void message
}

export function SupportRequestForm() {
  const [category, setCategory] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending || !category || !message.trim()) return
    setPending(true)
    setError(null)
    try {
      await sendSupportRequest(category, message)
      setMessage('')
    } catch {
      setError('문의를 보내지 못했습니다. 다시 시도해 주세요.')
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h1>고객 문의</h1>
      <Select label="문의 유형" name="category" placeholder="유형을 선택하세요" required value={category} onValueChange={setCategory}>
        <SelectItem id="shipping">배송</SelectItem>
        <SelectItem id="payment">결제</SelectItem>
        <SelectItem id="account">계정</SelectItem>
        <SelectItem id="other">기타</SelectItem>
      </Select>
      <TextArea label="내용" name="message" rows={6} required value={message} onValueChange={setMessage} />
      <Button type="submit" pending={pending} pendingLabel="보내는 중">
        보내기
      </Button>
      {error && <p role="alert">{error}</p>}
    </form>
  )
}
