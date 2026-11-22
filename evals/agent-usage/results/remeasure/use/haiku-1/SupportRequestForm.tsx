import { useState, type FormEvent } from 'react'
import { Button, Select, SelectItem, TextArea } from '@canon/react'

export type SupportCategory = 'delivery' | 'payment' | 'account' | 'other'

export interface SupportRequestInput {
  category: SupportCategory
  content: string
}

/**
 * 고객 문의를 서버에 보낸다.
 * 아직 서버 API가 없어 아무 일도 하지 않는 stub이다.
 */
export async function submitSupportRequest(_input: SupportRequestInput): Promise<void> {}

const categories: { id: SupportCategory; label: string }[] = [
  { id: 'delivery', label: '배송' },
  { id: 'payment', label: '결제' },
  { id: 'account', label: '계정' },
  { id: 'other', label: '기타' },
]

/**
 * 고객 문의 폼이다. 문의 유형과 내용을 모두 입력해야 보낼 수 있다.
 * 브라우저 기본 검증 대신 같은 형식의 메시지를 직접 보여 준다.
 */
export function SupportRequestForm() {
  const [category, setCategory] = useState<SupportCategory | null>(null)
  const [content, setContent] = useState('')
  const [categoryError, setCategoryError] = useState<string | null>(null)
  const [contentError, setContentError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [sent, setSent] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextCategoryError = category === null ? '문의 유형을 선택해 주세요.' : null
    const nextContentError = content.trim() === '' ? '문의 내용을 입력해 주세요.' : null
    setCategoryError(nextCategoryError)
    setContentError(nextContentError)
    setSent(false)
    if (category === null || nextContentError !== null) return

    setPending(true)
    try {
      await submitSupportRequest({ category, content: content.trim() })
      setSent(true)
      setContent('')
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate aria-labelledby="support-request-title">
      <h1 id="support-request-title">고객 문의</h1>
      <Select
        label="문의 유형"
        name="category"
        placeholder="문의 유형을 선택하세요"
        value={category}
        onValueChange={(id) => {
          setCategory(id as SupportCategory | null)
          setCategoryError(null)
        }}
        invalid={categoryError !== null}
        errorMessage={categoryError ?? undefined}
      >
        {categories.map((item) => (
          <SelectItem key={item.id} id={item.id}>
            {item.label}
          </SelectItem>
        ))}
      </Select>
      <TextArea
        label="문의 내용"
        name="content"
        rows={6}
        value={content}
        onValueChange={(next) => {
          setContent(next)
          setContentError(null)
        }}
        invalid={contentError !== null}
        errorMessage={contentError ?? undefined}
      />
      <Button type="submit" pending={pending} pendingLabel="보내는 중">
        문의 보내기
      </Button>
      {sent && <p role="status">문의가 접수되었습니다.</p>}
    </form>
  )
}
