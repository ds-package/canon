import { type FormEvent, useState } from 'react'
import { Button, Select, SelectItem, TextArea } from '@canon/react'
import './screens.css'

type SupportCategory = 'shipping' | 'payment' | 'account' | 'other'

interface SupportRequest {
  category: SupportCategory
  message: string
}

const categories: ReadonlyArray<{ id: SupportCategory; label: string }> = [
  { id: 'shipping', label: '배송' },
  { id: 'payment', label: '결제' },
  { id: 'account', label: '계정' },
  { id: 'other', label: '기타' },
]

function isSupportCategory(value: string | null): value is SupportCategory {
  return categories.some((category) => category.id === value)
}

// Stub: replace with the real support API.
async function submitSupportRequest(request: SupportRequest): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 500))
  void request
}

export function SupportRequestForm() {
  const [category, setCategory] = useState<SupportCategory | null>(null)
  const [message, setMessage] = useState('')
  const [showErrors, setShowErrors] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const categoryMissing = category === null
  const messageMissing = message.trim() === ''

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (category === null || messageMissing) {
      setShowErrors(true)
      return
    }
    setSubmitting(true)
    try {
      await submitSupportRequest({ category, message })
      setCategory(null)
      setMessage('')
      setShowErrors(false)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    // noValidate keeps validation messages in Canon errorMessage instead of browser bubbles.
    <form className="screen" onSubmit={handleSubmit} noValidate aria-labelledby="support-request-title">
      <h1 id="support-request-title" className="screen-title">고객 문의</h1>
      <div className="screen-stack">
        <Select
          label="문의 유형"
          name="category"
          placeholder="유형을 선택하세요"
          required
          value={category}
          onValueChange={(value) => setCategory(isSupportCategory(value) ? value : null)}
          invalid={showErrors && categoryMissing}
          errorMessage="문의 유형을 선택해 주세요."
        >
          {categories.map((item) => (
            <SelectItem key={item.id} id={item.id}>{item.label}</SelectItem>
          ))}
        </Select>
        <TextArea
          label="문의 내용"
          name="message"
          rows={6}
          required
          value={message}
          onValueChange={setMessage}
          invalid={showErrors && messageMissing}
          errorMessage="문의 내용을 입력해 주세요."
        />
      </div>
      <div className="screen-actions">
        <Button type="submit" pending={submitting} pendingLabel="보내는 중">
          보내기
        </Button>
      </div>
    </form>
  )
}
