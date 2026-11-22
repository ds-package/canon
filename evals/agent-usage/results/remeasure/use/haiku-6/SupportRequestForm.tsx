import { useState, type FormEvent } from 'react'
import { Button, Select, SelectItem, TextArea } from '@canon/react'

type InquiryType = 'delivery' | 'payment' | 'account' | 'other'

const inquiryTypes: { value: InquiryType; label: string }[] = [
  { value: 'delivery', label: '배송' },
  { value: 'payment', label: '결제' },
  { value: 'account', label: '계정' },
  { value: 'other', label: '기타' },
]

// stub: 고객 문의 전송 API가 아직 없다.
async function submitSupportRequest(input: { type: InquiryType; content: string }): Promise<void> {
  void input
}

export function SupportRequestForm() {
  const [type, setType] = useState<InquiryType | null>(null)
  const [content, setContent] = useState('')
  const [errors, setErrors] = useState<{ type?: string; content?: string }>({})
  const [sending, setSending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors: typeof errors = {}
    if (type === null) nextErrors.type = '문의 유형을 골라 주세요.'
    if (content.trim() === '') nextErrors.content = '문의 내용을 적어 주세요.'
    setErrors(nextErrors)
    if (type === null || Object.keys(nextErrors).length > 0) return

    setSending(true)
    try {
      await submitSupportRequest({ type, content: content.trim() })
    } finally {
      setSending(false)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} aria-label="고객 문의">
      <Select
        label="문의 유형"
        placeholder="유형을 고르세요"
        value={type}
        onValueChange={(value) => setType(value as InquiryType | null)}
        invalid={errors.type !== undefined}
        errorMessage={errors.type}
      >
        {inquiryTypes.map((item) => (
          <SelectItem key={item.value} id={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </Select>
      <TextArea
        label="문의 내용"
        rows={6}
        value={content}
        onValueChange={setContent}
        invalid={errors.content !== undefined}
        errorMessage={errors.content}
      />
      <Button type="submit" pending={sending} pendingLabel="보내는 중">
        보내기
      </Button>
    </form>
  )
}
