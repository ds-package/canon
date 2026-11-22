import { useState, type FormEvent } from 'react'
import { Button, Select, SelectItem, TextArea } from '@canon/react'

type SupportCategory = 'delivery' | 'payment' | 'account' | 'other'

/**
 * 고객 문의를 서버에 보낸다.
 * stub: 서버 호출은 아직 없으며 항상 성공한다.
 */
async function sendSupportRequest(input: { category: SupportCategory; content: string }): Promise<void> {
  void input
}

/**
 * 문의 유형을 고르고 내용을 여러 줄로 적어 보내는 고객 문의 폼이다.
 * 유형이나 내용이 비어 있으면 보내지 않고 해당 항목에 오류를 보여 준다.
 */
export function SupportRequestForm() {
  const [category, setCategory] = useState<SupportCategory | null>(null)
  const [content, setContent] = useState('')
  const [showErrors, setShowErrors] = useState(false)
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  const categoryMissing = showErrors && category === null
  const contentMissing = showErrors && content.trim() === ''

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending) return

    setShowErrors(true)
    if (category === null || content.trim() === '') return

    setSending(true)
    try {
      await sendSupportRequest({ category, content })
      setSent(true)
    } finally {
      setSending(false)
    }
  }

  if (sent) {
    return (
      <main>
        <h1>문의가 접수되었습니다</h1>
      </main>
    )
  }

  return (
    <main>
      <h1>고객 문의</h1>
      <form onSubmit={handleSubmit}>
        <Select
          label="문의 유형"
          name="category"
          placeholder="문의 유형을 고르세요"
          value={category}
          onValueChange={(next) => setCategory(next as SupportCategory | null)}
          invalid={categoryMissing}
          errorMessage={categoryMissing ? '문의 유형을 골라 주세요.' : undefined}
        >
          <SelectItem id="delivery">배송</SelectItem>
          <SelectItem id="payment">결제</SelectItem>
          <SelectItem id="account">계정</SelectItem>
          <SelectItem id="other">기타</SelectItem>
        </Select>
        <TextArea
          label="문의 내용"
          name="content"
          rows={6}
          value={content}
          onValueChange={setContent}
          invalid={contentMissing}
          errorMessage={contentMissing ? '문의 내용을 적어 주세요.' : undefined}
        />
        <Button type="submit" pending={sending} pendingLabel="보내는 중">
          문의 보내기
        </Button>
      </form>
    </main>
  )
}
