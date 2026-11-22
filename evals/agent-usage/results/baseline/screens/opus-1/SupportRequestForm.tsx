import { type FormEvent, useState } from 'react'
import { Button, Select, SelectItem, TextArea } from '@canon/react'
import './screens.css'

type SupportCategory = 'shipping' | 'payment' | 'account' | 'other'

interface SupportRequest {
  category: SupportCategory
  message: string
}

// Stub: replace with the real support request API call.
async function submitSupportRequest(request: SupportRequest): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 800))
  void request
}

export function SupportRequestForm() {
  const [category, setCategory] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [showErrors, setShowErrors] = useState(false)
  const [pending, setPending] = useState(false)
  const [sent, setSent] = useState(false)

  const categoryMissing = category === null
  const messageMissing = message.trim() === ''

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (categoryMissing || messageMissing) {
      setShowErrors(true)
      return
    }
    setPending(true)
    try {
      await submitSupportRequest({ category: category as SupportCategory, message })
      setSent(true)
      setCategory(null)
      setMessage('')
      setShowErrors(false)
    } finally {
      setPending(false)
    }
  }

  return (
    <section className="screen" aria-labelledby="support-request-title">
      <h2 id="support-request-title" className="screen-title">고객 문의</h2>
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
          invalid={showErrors && categoryMissing}
          errorMessage={showErrors && categoryMissing ? '문의 유형을 골라 주세요.' : undefined}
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
          invalid={showErrors && messageMissing}
          errorMessage={showErrors && messageMissing ? '문의 내용을 적어 주세요.' : undefined}
        />
        <div className="screen-actions">
          <Button type="submit" pending={pending} pendingLabel="보내는 중">
            보내기
          </Button>
        </div>
        {sent && <p className="screen-message" role="status">문의를 보냈습니다.</p>}
      </form>
    </section>
  )
}
