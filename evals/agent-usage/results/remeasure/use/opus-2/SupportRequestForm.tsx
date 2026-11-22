import { type FormEvent, useState } from 'react'
import { Button, Select, SelectItem, TextArea } from '@canon/react'
import './screens.css'

type SupportCategory = 'shipping' | 'payment' | 'account' | 'other'

interface SupportRequest {
  category: SupportCategory
  message: string
}

const categories: readonly SupportCategory[] = ['shipping', 'payment', 'account', 'other']

function isSupportCategory(value: string | null): value is SupportCategory {
  return value !== null && (categories as readonly string[]).includes(value)
}

// stub: 문의 접수 API가 생기면 교체한다.
async function submitSupportRequest(request: SupportRequest): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 500))
  console.info('submitted support request', request)
}

export function SupportRequestForm() {
  const [category, setCategory] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [pending, setPending] = useState(false)
  const [sent, setSent] = useState(false)

  const categoryInvalid = submitted && !isSupportCategory(category)
  const messageInvalid = submitted && !message.trim()

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    setSent(false)
    if (!isSupportCategory(category) || !message.trim()) return

    setPending(true)
    try {
      await submitSupportRequest({ category, message })
      setSent(true)
      setCategory(null)
      setMessage('')
      setSubmitted(false)
    } finally {
      setPending(false)
    }
  }

  return (
    <form className="screen" noValidate onSubmit={handleSubmit} aria-labelledby="support-request-title">
      <h2 className="screen-title" id="support-request-title">고객 문의</h2>
      <Select
        label="문의 유형"
        name="category"
        placeholder="유형을 선택해 주세요"
        required
        value={category}
        onValueChange={setCategory}
        invalid={categoryInvalid}
        errorMessage={categoryInvalid ? '문의 유형을 선택해 주세요.' : undefined}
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
        invalid={messageInvalid}
        errorMessage={messageInvalid ? '문의 내용을 입력해 주세요.' : undefined}
      />
      <div className="screen-actions">
        <Button type="submit" pending={pending} pendingLabel="보내는 중">
          보내기
        </Button>
      </div>
      {sent && <p className="screen-message" role="status">문의를 보냈습니다.</p>}
    </form>
  )
}
