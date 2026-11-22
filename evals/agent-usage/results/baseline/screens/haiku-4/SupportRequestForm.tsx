import { useState, type FormEvent } from 'react'
import { Button, Select, SelectItem, TextArea } from '@canon/react'

const inquiryTypes = [
  { id: 'shipping', label: '배송' },
  { id: 'payment', label: '결제' },
  { id: 'account', label: '계정' },
  { id: 'other', label: '기타' },
] as const

// stub: 서버 문의 등록 API가 생기면 교체한다.
async function submitSupportRequest(input: { type: string; content: string }): Promise<void> {
  void input
}

export function SupportRequestForm() {
  const [inquiryType, setInquiryType] = useState<string | null>(null)
  const [content, setContent] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const typeMissing = submitted && inquiryType === null
  const contentMissing = submitted && content.trim() === ''

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    if (inquiryType === null || content.trim() === '') return
    setSubmitting(true)
    try {
      await submitSupportRequest({ type: inquiryType, content })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main>
      <h1>고객 문의</h1>
      <form onSubmit={handleSubmit} noValidate>
        <Select
          label="문의 유형"
          placeholder="문의 유형을 고르세요"
          value={inquiryType}
          onValueChange={setInquiryType}
          invalid={typeMissing}
          errorMessage={typeMissing ? '문의 유형을 골라 주세요.' : undefined}
        >
          {inquiryTypes.map((type) => (
            <SelectItem key={type.id} id={type.id}>
              {type.label}
            </SelectItem>
          ))}
        </Select>
        <TextArea
          label="문의 내용"
          rows={6}
          value={content}
          onValueChange={setContent}
          invalid={contentMissing}
          errorMessage={contentMissing ? '문의 내용을 적어 주세요.' : undefined}
        />
        <Button type="submit" variant="primary" pending={submitting} pendingLabel="보내는 중">
          보내기
        </Button>
      </form>
    </main>
  )
}
