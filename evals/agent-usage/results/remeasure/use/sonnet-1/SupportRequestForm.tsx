import { useState, type FormEvent } from 'react'
import { Button, Select, SelectItem, TextArea } from '@canon/react'

// stub: 실제 문의 접수 API로 교체한다.
async function sendSupportRequest(input: { category: string; message: string }): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 500))
  void input
}

export function SupportRequestForm() {
  const [category, setCategory] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!category || !message.trim()) return
    setPending(true)
    try {
      await sendSupportRequest({ category, message })
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <h1>고객 문의</h1>
      <Select
        label="문의 유형"
        name="category"
        placeholder="유형을 선택하세요"
        value={category}
        onValueChange={setCategory}
        required
      >
        <SelectItem id="delivery">배송</SelectItem>
        <SelectItem id="payment">결제</SelectItem>
        <SelectItem id="account">계정</SelectItem>
        <SelectItem id="other">기타</SelectItem>
      </Select>
      <TextArea label="내용" name="message" value={message} onValueChange={setMessage} required />
      <Button type="submit" pending={pending} pendingLabel="보내는 중">
        보내기
      </Button>
    </form>
  )
}
