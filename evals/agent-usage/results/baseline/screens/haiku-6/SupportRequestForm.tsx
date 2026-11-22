import { type FormEvent, useState } from 'react'
import { Button, Select, SelectItem, TextArea } from '@canon/react'

type InquiryType = 'delivery' | 'payment' | 'account' | 'other'

const INQUIRY_TYPES: { value: InquiryType; label: string }[] = [
  { value: 'delivery', label: '배송' },
  { value: 'payment', label: '결제' },
  { value: 'account', label: '계정' },
  { value: 'other', label: '기타' },
]

// Stub: replace with the real support request API call.
async function submitSupportRequest(input: { type: InquiryType; content: string }): Promise<void> {
  void input
}

function isInquiryType(value: string | null): value is InquiryType {
  return INQUIRY_TYPES.some((item) => item.value === value)
}

export function SupportRequestForm() {
  const [inquiryType, setInquiryType] = useState<string | null>(null)
  const [content, setContent] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [sending, setSending] = useState(false)

  const typeMissing = !isInquiryType(inquiryType)
  const contentMissing = content.trim() === ''

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    if (!isInquiryType(inquiryType) || contentMissing) return

    setSending(true)
    try {
      await submitSupportRequest({ type: inquiryType, content: content.trim() })
      setInquiryType(null)
      setContent('')
      setSubmitted(false)
    } finally {
      setSending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <h1>고객 문의</h1>
      <Select
        label="문의 유형"
        placeholder="문의 유형을 고르세요"
        required
        invalid={submitted && typeMissing}
        errorMessage="문의 유형을 골라 주세요."
        value={inquiryType}
        onValueChange={setInquiryType}
      >
        {INQUIRY_TYPES.map((item) => (
          <SelectItem key={item.value} id={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </Select>
      <TextArea
        label="문의 내용"
        rows={6}
        required
        invalid={submitted && contentMissing}
        errorMessage="문의 내용을 입력해 주세요."
        value={content}
        onValueChange={setContent}
      />
      <Button type="submit" pending={sending} pendingLabel="보내는 중">
        보내기
      </Button>
    </form>
  )
}
