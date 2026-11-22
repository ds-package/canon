import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Button, TextField } from '@canon/react'

// 서버 호출은 아직 stub이다.
async function saveShippingAddress(address: { recipient: string; phone: string; address: string }) {}

const NOTICE_MS = 3000

export function ShippingAddressForm() {
  const [recipient, setRecipient] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [saved, setSaved] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    try {
      await saveShippingAddress({ recipient, phone, address })
    } catch {
      return
    }
    setSaved(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setSaved(false), NOTICE_MS)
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
        <Button type="submit">저장</Button>
      </form>
      {saved ? <p role="status">배송지를 저장했습니다</p> : null}
    </section>
  )
}
