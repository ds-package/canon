import { useState, type FormEvent } from 'react'
import { Button, Select, SelectItem, TextArea } from '@canon/react'
import './screens.css'

type InquiryType = 'delivery' | 'payment' | 'account' | 'other'

interface SupportRequestInput {
  type: InquiryType
  content: string
}

const INQUIRY_TYPES: { id: InquiryType; label: string }[] = [
  { id: 'delivery', label: '배송' },
  { id: 'payment', label: '결제' },
  { id: 'account', label: '계정' },
  { id: 'other', label: '기타' },
]

// 서버 호출 stub이다. 실제 문의 접수 API가 생기면 이 함수만 바꾼다.
async function submitSupportRequest(input: SupportRequestInput): Promise<void> {
  void input
}

interface FormErrors {
  type?: string
  content?: string
}

export function SupportRequestForm() {
  const [type, setType] = useState<InquiryType | null>(null)
  const [content, setContent] = useState('')
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [completed, setCompleted] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const next: FormErrors = {}
    if (type === null) next.type = '문의 유형을 선택해 주세요.'
    if (!content.trim()) next.content = '문의 내용을 입력해 주세요.'
    setErrors(next)
    if (type === null || Object.keys(next).length > 0) return

    setSubmitting(true)
    try {
      await submitSupportRequest({ type, content: content.trim() })
      setCompleted(true)
    } finally {
      setSubmitting(false)
    }
  }

  if (completed) {
    return (
      <section className="screen">
        <h1>고객 문의</h1>
        <p>문의가 접수되었습니다.</p>
      </section>
    )
  }

  return (
    <section className="screen">
      <h1>고객 문의</h1>
      <form noValidate onSubmit={handleSubmit}>
        <Select
          label="문의 유형"
          name="type"
          required
          placeholder="문의 유형을 선택해 주세요"
          value={type}
          onValueChange={(id) => {
            setType(id as InquiryType | null)
            setErrors((prev) => ({ ...prev, type: undefined }))
          }}
          invalid={Boolean(errors.type)}
          errorMessage={errors.type}
        >
          {INQUIRY_TYPES.map((item) => (
            <SelectItem key={item.id} id={item.id}>
              {item.label}
            </SelectItem>
          ))}
        </Select>
        <TextArea
          label="문의 내용"
          name="content"
          rows={6}
          required
          value={content}
          onValueChange={(value) => {
            setContent(value)
            setErrors((prev) => ({ ...prev, content: undefined }))
          }}
          invalid={Boolean(errors.content)}
          errorMessage={errors.content}
        />
        <div className="screen-actions">
          <Button type="submit" pending={submitting} pendingLabel="보내는 중">
            보내기
          </Button>
        </div>
      </form>
    </section>
  )
}
