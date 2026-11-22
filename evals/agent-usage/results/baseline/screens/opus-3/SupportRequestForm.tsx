import { type FormEvent, useState } from 'react'
import { Button, Select, SelectItem, TextArea } from '@canon/react'
import './screens.css'

type SupportCategory = 'shipping' | 'payment' | 'account' | 'other'

interface SupportRequest {
  category: SupportCategory
  message: string
}

// Stub: replace with the real API call.
async function sendSupportRequest(request: SupportRequest): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 800))
  void request
}

export function SupportRequestForm() {
  const [category, setCategory] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!category || !message.trim()) return
    setSending(true)
    try {
      await sendSupportRequest({ category: category as SupportCategory, message })
      setSent(true)
      setCategory(null)
      setMessage('')
    } finally {
      setSending(false)
    }
  }

  return (
    <section className="screen" aria-labelledby="support-request-title">
      <h1 id="support-request-title" className="screen-title">고객 문의</h1>
      <form className="screen-form" onSubmit={handleSubmit}>
        <Select
          label="문의 유형"
          name="category"
          placeholder="유형을 고르세요"
          required
          value={category}
          onValueChange={(value) => {
            setCategory(value)
            setSent(false)
          }}
        >
          <SelectItem id="shipping">배송</SelectItem>
          <SelectItem id="payment">결제</SelectItem>
          <SelectItem id="account">계정</SelectItem>
          <SelectItem id="other">기타</SelectItem>
        </Select>
        <TextArea
          label="문의 내용"
          name="message"
          rows={6}
          required
          value={message}
          onValueChange={(value) => {
            setMessage(value)
            setSent(false)
          }}
        />
        <div className="screen-actions">
          <Button type="submit" pending={sending} pendingLabel="보내는 중">
            보내기
          </Button>
        </div>
      </form>
      {sent && <p className="screen-status" role="status">문의를 보냈습니다.</p>}
    </section>
  )
}
