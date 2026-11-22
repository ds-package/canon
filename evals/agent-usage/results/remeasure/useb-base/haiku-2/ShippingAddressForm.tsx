import { useEffect, useState, type FormEvent } from 'react'
import { Button, TextField } from '@canon/react'

// 서버 호출은 아직 stub이다. 저장에 실패하면 throw한다고 가정한다.
async function saveShippingAddress(address: { recipient: string; phone: string; address: string }) {}

interface FormErrors {
  recipient?: string
  phone?: string
  address?: string
}

// 저장 성공 알림은 3초 뒤에 사라진다. savedAt이 바뀔 때마다 타이머를 다시 시작한다.
export function ShippingAddressForm() {
  const [recipient, setRecipient] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [errors, setErrors] = useState<FormErrors>({})
  const [saving, setSaving] = useState(false)
  const [savedAt, setSavedAt] = useState<number | null>(null)
  const [saveFailed, setSaveFailed] = useState(false)

  useEffect(() => {
    if (savedAt === null) return
    const timer = window.setTimeout(() => setSavedAt(null), 3000)
    return () => window.clearTimeout(timer)
  }, [savedAt])

  async function handleSave() {
    const next: FormErrors = {
      recipient: recipient.trim() ? undefined : '받는 분 이름을 입력해 주세요.',
      phone: phone.trim() ? undefined : '연락처를 입력해 주세요.',
      address: address.trim() ? undefined : '주소를 입력해 주세요.',
    }
    setErrors(next)
    if (next.recipient || next.phone || next.address) return

    setSaving(true)
    setSaveFailed(false)
    try {
      await saveShippingAddress({ recipient, phone, address })
      setSavedAt(Date.now())
    } catch {
      setSaveFailed(true)
    } finally {
      setSaving(false)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void handleSave()
  }

  return (
    <form noValidate onSubmit={handleSubmit}>
      <h2>배송지</h2>
      <TextField
        label="받는 분"
        name="recipient"
        autoComplete="name"
        required
        invalid={Boolean(errors.recipient)}
        errorMessage={errors.recipient}
        value={recipient}
        onValueChange={setRecipient}
      />
      <TextField
        label="연락처"
        name="phone"
        type="tel"
        autoComplete="tel"
        required
        invalid={Boolean(errors.phone)}
        errorMessage={errors.phone}
        value={phone}
        onValueChange={setPhone}
      />
      <TextField
        label="주소"
        name="address"
        autoComplete="street-address"
        required
        invalid={Boolean(errors.address)}
        errorMessage={errors.address}
        value={address}
        onValueChange={setAddress}
      />
      <Button type="submit" pending={saving} pendingLabel="저장 중">저장</Button>
      {savedAt !== null ? <p role="status">배송지를 저장했습니다</p> : null}
      {saveFailed ? <p role="alert">배송지를 저장하지 못했습니다. 다시 시도해 주세요.</p> : null}
    </form>
  )
}
