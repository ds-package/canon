import { type FormEvent, useState } from 'react'
import { Button, Select, SelectItem, TextArea } from '@canon/react'

type SupportCategory = 'shipping' | 'payment' | 'account' | 'other'

const categories: { value: SupportCategory; label: string }[] = [
  { value: 'shipping', label: '배송' },
  { value: 'payment', label: '결제' },
  { value: 'account', label: '계정' },
  { value: 'other', label: '기타' },
]

// stub: 고객 문의 서버 호출이 아직 없다.
async function submitSupportRequest(_request: { category: SupportCategory; content: string }): Promise<void> {}

export function SupportRequestForm() {
  const [category, setCategory] = useState<string | null>(null)
  const [content, setContent] = useState('')
  const [errors, setErrors] = useState<{ category?: string; content?: string }>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(false)
    setSubmitError(null)

    const nextErrors: { category?: string; content?: string } = {}
    if (!category) nextErrors.category = '문의 유형을 골라 주세요.'
    if (!content.trim()) nextErrors.content = '문의 내용을 적어 주세요.'
    setErrors(nextErrors)
    if (!category || nextErrors.content) return

    setSubmitting(true)
    try {
      await submitSupportRequest({ category: category as SupportCategory, content })
      setSubmitted(true)
      setContent('')
      setCategory(null)
    } catch {
      setSubmitError('문의를 보내지 못했어요. 입력한 내용은 그대로 있어요.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} aria-label="고객 문의">
      <h1>고객 문의</h1>
      <Select
        label="문의 유형"
        placeholder="문의 유형을 골라 주세요"
        required
        value={category}
        onValueChange={(value) => {
          setCategory(value)
          setErrors((prev) => ({ ...prev, category: undefined }))
        }}
        invalid={errors.category !== undefined}
        errorMessage={errors.category}
      >
        {categories.map((item) => (
          <SelectItem key={item.value} id={item.value} textValue={item.label}>
            {item.label}
          </SelectItem>
        ))}
      </Select>
      <TextArea
        label="문의 내용"
        rows={6}
        required
        value={content}
        onValueChange={(value) => {
          setContent(value)
          setErrors((prev) => ({ ...prev, content: undefined }))
        }}
        invalid={errors.content !== undefined}
        errorMessage={errors.content}
      />
      <Button type="submit" variant="primary" pending={submitting} pendingLabel="문의를 보내는 중">
        문의 보내기
      </Button>
      {submitted && <p role="status">문의가 접수되었어요.</p>}
      {submitError && <p role="alert">{submitError}</p>}
    </form>
  )
}
