import { type FormEvent, useState } from 'react'
import { Button, Select, SelectItem, TextArea } from '@canon/react'

// Stub: replace with the real server call.
async function sendSupportRequest(input: { category: string; message: string }): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 500))
  void input
}

export function SupportRequestForm() {
  const [category, setCategory] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)
  const [sent, setSent] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!category || !message.trim()) return
    setPending(true)
    try {
      await sendSupportRequest({ category, message })
      setSent(true)
      setMessage('')
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={submit}>
      <h1>고객 문의</h1>
      <Select
        label="문의 유형"
        name="category"
        placeholder="유형을 선택하세요"
        required
        value={category}
        onValueChange={setCategory}
      >
        <SelectItem id="delivery">배송</SelectItem>
        <SelectItem id="payment">결제</SelectItem>
        <SelectItem id="account">계정</SelectItem>
        <SelectItem id="other">기타</SelectItem>
      </Select>
      <TextArea label="내용" name="message" required value={message} onValueChange={setMessage} />
      <Button type="submit" pending={pending} pendingLabel="보내는 중">
        보내기
      </Button>
      {sent && <p role="status">문의가 접수되었습니다.</p>}
    </form>
  )
}
