import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button, Select, SelectItem, TextArea } from '@canon/react'

type SupportType = 'delivery' | 'payment' | 'account' | 'other'

const supportTypes: { id: SupportType; label: string }[] = [
  { id: 'delivery', label: '배송' },
  { id: 'payment', label: '결제' },
  { id: 'account', label: '계정' },
  { id: 'other', label: '기타' },
]

// 서버 연동 전 stub. 실제 구현에서는 문의 전송 API를 호출하고 실패하면 예외를 던진다.
async function submitSupportRequest(input: { type: SupportType; content: string }): Promise<void> {
  void input
}

export function SupportRequestForm() {
  const [type, setType] = useState<SupportType | null>(null)
  const [content, setContent] = useState('')
  const [errors, setErrors] = useState<{ type?: string; content?: string }>({})
  const [sending, setSending] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage(null)
    const nextErrors: { type?: string; content?: string } = {}
    if (!type) nextErrors.type = '문의 유형을 선택해 주세요.'
    if (content.trim() === '') nextErrors.content = '문의 내용을 입력해 주세요.'
    setErrors(nextErrors)
    if (!type || Object.keys(nextErrors).length > 0) return

    setSending(true)
    try {
      await submitSupportRequest({ type, content })
      setType(null)
      setContent('')
      setMessage('문의가 접수되었습니다.')
    } catch {
      setMessage('문의를 보내지 못했습니다. 다시 시도해 주세요.')
    } finally {
      setSending(false)
    }
  }

  return (
    <main>
      <h1>고객 문의</h1>
      <form onSubmit={handleSubmit} noValidate>
        <Select
          label="문의 유형"
          placeholder="문의 유형을 선택해 주세요"
          value={type}
          onValueChange={(value) => setType(value as SupportType | null)}
          invalid={Boolean(errors.type)}
          errorMessage={errors.type}
        >
          {supportTypes.map((item) => (
            <SelectItem key={item.id} id={item.id}>
              {item.label}
            </SelectItem>
          ))}
        </Select>
        <TextArea
          label="문의 내용"
          rows={6}
          value={content}
          onValueChange={setContent}
          invalid={Boolean(errors.content)}
          errorMessage={errors.content}
        />
        <Button type="submit" variant="primary" pending={sending} pendingLabel="보내는 중">
          보내기
        </Button>
      </form>
      {message && <p role="status">{message}</p>}
    </main>
  )
}
