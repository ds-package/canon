import { useState, type FormEvent } from 'react'
import { Button, Select, SelectItem, TextArea } from '@canon/react'
import './screens.css'

type SupportCategory = 'shipping' | 'payment' | 'account' | 'other'

interface SupportRequest {
  category: SupportCategory
  message: string
}

/** 고객 문의를 보낸다. 서버 API가 생기기 전까지의 stub이다. */
async function sendSupportRequest(request: SupportRequest): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 500))
  void request
}

function isSupportCategory(value: string | null): value is SupportCategory {
  return value === 'shipping' || value === 'payment' || value === 'account' || value === 'other'
}

/** 문의 유형을 고르고 여러 줄 내용을 적어 보내는 고객 문의 폼이다. */
export function SupportRequestForm() {
  const [category, setCategory] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [pending, setPending] = useState(false)

  const categoryMissing = submitted && !isSupportCategory(category)
  const messageMissing = submitted && !message.trim()

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    if (!isSupportCategory(category) || !message.trim()) return

    setPending(true)
    try {
      await sendSupportRequest({ category, message: message.trim() })
      setCategory(null)
      setMessage('')
      setSubmitted(false)
    } finally {
      setPending(false)
    }
  }

  return (
    <form className="screen" noValidate onSubmit={handleSubmit} aria-labelledby="support-request-title">
      <h1 id="support-request-title">고객 문의</h1>
      <Select
        label="문의 유형"
        name="category"
        placeholder="유형을 선택하세요"
        required
        value={category}
        onValueChange={setCategory}
        invalid={categoryMissing}
        errorMessage={categoryMissing ? '문의 유형을 선택해 주세요.' : undefined}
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
        invalid={messageMissing}
        errorMessage={messageMissing ? '문의 내용을 입력해 주세요.' : undefined}
      />
      <div className="screen-actions">
        <Button type="submit" pending={pending} pendingLabel="보내는 중">
          보내기
        </Button>
      </div>
    </form>
  )
}
