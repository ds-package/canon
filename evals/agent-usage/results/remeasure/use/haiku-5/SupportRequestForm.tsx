import { useState, type FormEvent } from 'react'
import { Button, Select, SelectItem, TextArea } from '@canon/react'

type SupportCategory = 'shipping' | 'payment' | 'account' | 'other'

const categories: { id: SupportCategory; label: string }[] = [
  { id: 'shipping', label: '배송' },
  { id: 'payment', label: '결제' },
  { id: 'account', label: '계정' },
  { id: 'other', label: '기타' },
]

// shortcut: 문의 접수 API가 아직 없어 전송을 흉내 낸다.
async function submitSupportRequest(input: { category: SupportCategory; content: string }): Promise<void> {
  void input
}

/**
 * 고객 문의 폼. 문의 유형을 고르고 내용을 여러 줄로 적어 보낸다.
 * 유형이나 내용이 비어 있으면 보내지 않고 해당 필드에 오류를 보여 준다.
 */
export function SupportRequestForm() {
  const [category, setCategory] = useState<SupportCategory | null>(null)
  const [content, setContent] = useState('')
  const [categoryError, setCategoryError] = useState<string | null>(null)
  const [contentError, setContentError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextCategoryError = category ? null : '문의 유형을 골라 주세요.'
    const nextContentError = content.trim() ? null : '내용을 입력해 주세요.'
    setCategoryError(nextCategoryError)
    setContentError(nextContentError)
    setSent(false)
    if (!category || nextContentError) return

    setPending(true)
    try {
      await submitSupportRequest({ category, content: content.trim() })
      setSent(true)
      setContent('')
      setCategory(null)
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} aria-labelledby="support-request-title">
      <h1 id="support-request-title">고객 문의</h1>
      <Select
        label="문의 유형"
        placeholder="유형을 고르세요"
        value={category}
        onValueChange={(value) => setCategory(value as SupportCategory | null)}
        invalid={categoryError !== null}
        errorMessage={categoryError ?? undefined}
      >
        {categories.map((item) => (
          <SelectItem key={item.id} id={item.id}>{item.label}</SelectItem>
        ))}
      </Select>
      <TextArea
        label="내용"
        rows={6}
        value={content}
        onValueChange={setContent}
        invalid={contentError !== null}
        errorMessage={contentError ?? undefined}
      />
      <Button type="submit" pending={pending}>보내기</Button>
      {sent && <p role="status">문의가 접수되었습니다.</p>}
    </form>
  )
}
