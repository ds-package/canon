import { useState, type FormEvent } from 'react'
import { Button, Select, SelectItem, TextArea } from '@canon/react'

// stub: 문의 접수 API가 생기면 실제 호출로 바꾼다.
async function sendSupportRequest(input: { category: string; message: string }): Promise<void> {
  void input
  await new Promise((resolve) => setTimeout(resolve, 500))
}

export function SupportRequestForm() {
  const [category, setCategory] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!category || !message.trim()) return
    setSending(true)
    try {
      await sendSupportRequest({ category, message })
    } finally {
      setSending(false)
    }
  }

  return (
    <form onSubmit={(event) => void onSubmit(event)}>
      <h2>고객 문의</h2>
      <Select
        label="문의 유형"
        name="category"
        placeholder="유형을 선택해 주세요"
        value={category}
        onValueChange={setCategory}
        required
      >
        <SelectItem id="delivery">배송</SelectItem>
        <SelectItem id="payment">결제</SelectItem>
        <SelectItem id="account">계정</SelectItem>
        <SelectItem id="other">기타</SelectItem>
      </Select>
      <TextArea label="내용" name="message" rows={6} value={message} onValueChange={setMessage} required />
      <Button type="submit" pending={sending} pendingLabel="보내는 중">보내기</Button>
    </form>
  )
}
