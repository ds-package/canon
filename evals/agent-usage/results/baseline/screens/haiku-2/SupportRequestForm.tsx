import { type FormEvent, useState } from 'react'
import { Button, Select, SelectItem, TextArea } from '@canon/react'

type InquiryType = 'delivery' | 'payment' | 'account' | 'other'

const inquiryTypes: { id: InquiryType; label: string }[] = [
  { id: 'delivery', label: '배송' },
  { id: 'payment', label: '결제' },
  { id: 'account', label: '계정' },
  { id: 'other', label: '기타' },
]

// shortcut: stub. 문의 전송 API가 생기면 이 함수를 실제 호출로 바꾼다.
async function submitSupportRequest(input: { type: InquiryType; content: string }): Promise<void> {
  void input
}

export function SupportRequestForm() {
  const [type, setType] = useState<InquiryType>('delivery')
  const [content, setContent] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSent(false)

    if (!content.trim()) {
      setError('문의 내용을 입력해 주세요.')
      return
    }

    setPending(true)
    try {
      await submitSupportRequest({ type, content: content.trim() })
      setSent(true)
      setContent('')
    } catch {
      setError('문의를 보내지 못했습니다. 입력한 내용은 그대로 있습니다.')
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h1>고객 문의</h1>
      <Select
        label="문의 유형"
        value={type}
        onValueChange={(next) => {
          if (next) setType(next as InquiryType)
        }}
      >
        {inquiryTypes.map((item) => (
          <SelectItem key={item.id} id={item.id}>
            {item.label}
          </SelectItem>
        ))}
      </Select>
      <TextArea
        label="문의 내용"
        value={content}
        onValueChange={setContent}
        rows={6}
        required
      />
      {error && <p role="alert">{error}</p>}
      {sent && <p role="status">문의가 접수되었습니다.</p>}
      <Button type="submit" pending={pending} pendingLabel="보내는 중">
        보내기
      </Button>
    </form>
  )
}
