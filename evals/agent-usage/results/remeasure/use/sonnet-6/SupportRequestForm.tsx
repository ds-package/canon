import { useState, type FormEvent } from 'react'
import { Button, Select, SelectItem, TextArea } from '@canon/react'

// stub: 문의 접수 API가 생기면 교체한다.
async function sendSupportRequest(input: { category: string; message: string }): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 500))
  void input
}

export function SupportRequestForm() {
  const [category, setCategory] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)
  const [sent, setSent] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!category) return
    setPending(true)
    try {
      await sendSupportRequest({ category, message })
      setSent(true)
    } finally {
      setPending(false)
    }
  }

  if (sent) return <p role="status">문의가 접수되었습니다.</p>

  return (
    <form onSubmit={submit} style={{ display: 'grid', gap: 16, maxWidth: 400 }}>
      <Select label="문의 유형" placeholder="유형을 선택하세요" required value={category} onValueChange={setCategory}>
        <SelectItem id="delivery">배송</SelectItem>
        <SelectItem id="payment">결제</SelectItem>
        <SelectItem id="account">계정</SelectItem>
        <SelectItem id="other">기타</SelectItem>
      </Select>
      <TextArea label="내용" required value={message} onValueChange={setMessage} />
      <Button type="submit" pending={pending} pendingLabel="보내는 중">
        보내기
      </Button>
    </form>
  )
}
