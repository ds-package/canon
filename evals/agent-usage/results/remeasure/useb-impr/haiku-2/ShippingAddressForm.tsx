import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Button, TextField } from '@canon/react'

const NOTICE_MS = 3000

// 서버 호출은 아직 stub이다. 저장에 성공하면 true를 돌려준다고 가정한다.
async function saveShippingAddress(address: { recipient: string; phone: string; address: string }): Promise<boolean> {
  return true
}

export function ShippingAddressForm() {
  const [recipient, setRecipient] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    let ok = false
    try {
      ok = await saveShippingAddress({ recipient, phone, address })
    } catch {
      ok = false
    }
    setSaving(false)
    if (ok) {
      setNotice(true)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setNotice(false), NOTICE_MS)
    }
  }

  return (
    <section>
      <h2>배송지</h2>
      <form onSubmit={handleSubmit}>
        <TextField
          label="받는 분"
          name="recipient"
          autoComplete="name"
          required
          value={recipient}
          onValueChange={setRecipient}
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
        <Button type="submit" pending={saving} pendingLabel="저장 중">저장</Button>
      </form>
      {notice ? <p role="status">배송지를 저장했습니다</p> : null}
    </section>
  )
}
