import { useState, type FormEvent } from 'react'
import { Button, Select, SelectItem, TextArea } from '@canon/react'
import './screens.css'

type SupportCategory = 'shipping' | 'payment' | 'account' | 'other'

interface SupportRequest {
  category: SupportCategory
  message: string
}

/** 고객 문의를 서버에 보낸다. 서버 API가 생기기 전까지 쓰는 stub이다. */
async function sendSupportRequest(request: SupportRequest): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 800))
  void request
}

export function SupportRequestForm() {
  const [category, setCategory] = useState<SupportCategory | null>(null)
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (category === null || message.trim() === '') return
    setSending(true)
    try {
      await sendSupportRequest({ category, message })
      setSent(true)
      setCategory(null)
      setMessage('')
    } finally {
      setSending(false)
    }
  }

  return (
    <form className="screen" onSubmit={handleSubmit} aria-labelledby="support-request-title">
      <h1 id="support-request-title" className="screen-title">고객 문의</h1>
      <div className="screen-stack">
        <Select
          label="문의 유형"
          name="category"
          placeholder="유형을 선택하세요"
          required
          value={category}
          onValueChange={(value) => setCategory(value as SupportCategory | null)}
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
          onValueChange={setMessage}
        />
      </div>
      <div className="screen-actions">
        <Button type="submit" pending={sending} pendingLabel="보내는 중">
          문의 보내기
        </Button>
      </div>
      {sent && (
        <p className="screen-message" role="status">문의를 보냈습니다. 답변은 이메일로 알려 드립니다.</p>
      )}
    </form>
  )
}
