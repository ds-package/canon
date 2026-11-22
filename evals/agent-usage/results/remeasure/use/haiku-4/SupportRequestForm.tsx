import { useState, type FormEvent } from 'react'
import { Button, Select, SelectItem, TextArea } from '@canon/react'

export type SupportCategory = 'delivery' | 'payment' | 'account' | 'other'

// 서버 호출 stub: 문의 접수 API가 붙기 전까지 항상 성공한다.
async function submitSupportRequest(input: { category: SupportCategory; message: string }): Promise<void> {
  void input
}

const categories: { value: SupportCategory; label: string }[] = [
  { value: 'delivery', label: '배송' },
  { value: 'payment', label: '결제' },
  { value: 'account', label: '계정' },
  { value: 'other', label: '기타' },
]

export function SupportRequestForm() {
  const [category, setCategory] = useState<SupportCategory | null>(null)
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting || category === null) return
    setSubmitting(true)
    try {
      await submitSupportRequest({ category, message })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main>
      <h1>고객 문의</h1>
      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '16px', maxWidth: '480px' }}>
        <Select
          label="문의 유형"
          placeholder="문의 유형을 고르세요"
          required
          value={category}
          onValueChange={(value) => setCategory(value as SupportCategory | null)}
        >
          {categories.map((item) => (
            <SelectItem key={item.value} id={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </Select>
        <TextArea
          label="문의 내용"
          name="message"
          rows={8}
          required
          value={message}
          onValueChange={setMessage}
        />
        <Button type="submit" pending={submitting} pendingLabel="보내는 중">
          보내기
        </Button>
      </form>
    </main>
  )
}
