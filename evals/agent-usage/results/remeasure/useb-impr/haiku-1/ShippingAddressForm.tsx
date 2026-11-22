import { useEffect, useState, type FormEvent } from 'react'
import { Button, TextField } from '@canon/react'

export interface ShippingAddress {
  recipientName: string
  phone: string
  address: string
}

// 서버 호출은 아직 stub이다. 저장에 성공하면 true를 돌려준다.
async function saveShippingAddress(address: ShippingAddress): Promise<boolean> {
  return true
}

const NOTICE_DURATION_MS = 3000

export function ShippingAddressForm() {
  const [recipientName, setRecipientName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!saved) return
    const timer = window.setTimeout(() => setSaved(false), NOTICE_DURATION_MS)
    return () => window.clearTimeout(timer)
  }, [saved])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    const ok = await saveShippingAddress({ recipientName, phone, address })
    setSaving(false)
    if (ok) setSaved(true)
  }

  return (
    <section>
      <h2>배송지</h2>
      <form onSubmit={(e) => void handleSubmit(e)}>
        <TextField
          label="받는 분 이름"
          name="recipientName"
          autoComplete="name"
          required
          value={recipientName}
          onValueChange={setRecipientName}
        />
        <TextField
          label="연락처"
          name="phone"
          type="tel"
          autoComplete="tel"
          required
          value={phone}
          onValueChange={setPhone}
        />
        <TextField
          label="주소"
          name="address"
          autoComplete="street-address"
          required
          value={address}
          onValueChange={setAddress}
        />
        <Button type="submit" pending={saving} pendingLabel="저장 중">
          저장
        </Button>
      </form>
      {saved ? <p role="status">배송지를 저장했습니다</p> : null}
    </section>
  )
}
