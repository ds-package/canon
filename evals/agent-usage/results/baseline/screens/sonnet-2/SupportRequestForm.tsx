import { useState } from 'react'
import { Button, Select, SelectItem, TextArea } from '@canon/react'
import './screens.css'

// stub: replace with the real support API call.
async function sendSupportRequest(input: { category: string; message: string }): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 500))
  void input
}

export function SupportRequestForm() {
  const [category, setCategory] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)

  async function submit() {
    if (!category || !message.trim()) return
    setPending(true)
    try {
      await sendSupportRequest({ category, message })
    } finally {
      setPending(false)
    }
  }

  return (
    <form
      className="screen"
      onSubmit={(event) => {
        event.preventDefault()
        void submit()
      }}
    >
      <h1>고객 문의</h1>
      <Select label="문의 유형" placeholder="유형을 선택하세요" required value={category} onValueChange={setCategory}>
        <SelectItem id="delivery">배송</SelectItem>
        <SelectItem id="payment">결제</SelectItem>
        <SelectItem id="account">계정</SelectItem>
        <SelectItem id="other">기타</SelectItem>
      </Select>
      <TextArea label="내용" rows={6} required value={message} onValueChange={setMessage} />
      <Button type="submit" pending={pending} pendingLabel="보내는 중" disabled={!category || !message.trim()}>
        보내기
      </Button>
    </form>
  )
}
