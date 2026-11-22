import { type FormEvent, useState } from 'react'
import { Button, Select, SelectItem, TextArea } from '@canon/react'

type SupportCategory = 'delivery' | 'payment' | 'account' | 'other'

// Stub: replace with the real support request server call.
async function submitSupportRequest(category: SupportCategory, content: string): Promise<void> {
  void category
  void content
}

const categories: { id: SupportCategory; label: string }[] = [
  { id: 'delivery', label: '배송' },
  { id: 'payment', label: '결제' },
  { id: 'account', label: '계정' },
  { id: 'other', label: '기타' },
]

export function SupportRequestForm() {
  const [category, setCategory] = useState<SupportCategory | null>(null)
  const [content, setContent] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const categoryMissing = submitted && category === null
  const contentMissing = submitted && content.trim() === ''

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    if (category === null || content.trim() === '') return
    await submitSupportRequest(category, content)
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <h1>고객 문의</h1>
      <Select
        label="문의 유형"
        placeholder="문의 유형을 고르세요"
        value={category}
        onValueChange={(value) => setCategory(value as SupportCategory | null)}
        invalid={categoryMissing}
        errorMessage="문의 유형을 골라 주세요."
        required
      >
        {categories.map((item) => (
          <SelectItem key={item.id} id={item.id}>{item.label}</SelectItem>
        ))}
      </Select>
      <TextArea
        label="문의 내용"
        value={content}
        onValueChange={setContent}
        rows={6}
        invalid={contentMissing}
        errorMessage="문의 내용을 적어 주세요."
        required
      />
      <Button type="submit" variant="primary">보내기</Button>
    </form>
  )
}
