import { useState, type FormEvent } from 'react'
import { Button, Select, SelectItem, TextArea } from '@canon/react'

const categories = [
  { id: 'shipping', label: '배송' },
  { id: 'payment', label: '결제' },
  { id: 'account', label: '계정' },
  { id: 'other', label: '기타' },
]

// Stub: replace with the real support API call.
async function submitSupportRequest(input: { category: string; message: string }): Promise<void> {
  void input
  await new Promise((resolve) => setTimeout(resolve, 500))
}

export function SupportRequestForm() {
  const [category, setCategory] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  const categoryMissing = error !== null && category === null
  const messageMissing = error !== null && !message.trim()

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    if (category === null || !message.trim()) {
      setError('문의 유형과 내용을 모두 입력해 주세요.')
      return
    }
    setError(null)
    setSubmitting(true)
    try {
      await submitSupportRequest({ category, message })
      setDone(true)
    } catch {
      setError('문의를 보내지 못했어요. 잠시 후 다시 시도해 주세요.')
    } finally {
      setSubmitting(false)
    }
  }

  if (done) return <p role="status">문의를 보냈어요.</p>

  return (
    <form onSubmit={(event) => void handleSubmit(event)} noValidate>
      <h1>고객 문의</h1>
      <Select
        label="문의 유형"
        placeholder="유형을 선택해 주세요"
        value={category}
        onValueChange={setCategory}
        required
        invalid={categoryMissing}
        errorMessage="문의 유형을 선택해 주세요."
      >
        {categories.map(({ id, label }) => (
          <SelectItem key={id} id={id}>{label}</SelectItem>
        ))}
      </Select>
      <TextArea
        label="내용"
        rows={6}
        value={message}
        onValueChange={setMessage}
        required
        invalid={messageMissing}
        errorMessage="내용을 입력해 주세요."
      />
      {error && <p role="alert">{error}</p>}
      <Button type="submit" pending={submitting} pendingLabel="보내는 중">
        보내기
      </Button>
    </form>
  )
}
