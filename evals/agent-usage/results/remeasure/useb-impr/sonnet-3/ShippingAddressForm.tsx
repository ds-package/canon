import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Button, TextField } from '@canon/react'

// 서버 호출은 아직 stub이다.
async function saveShippingAddress(address: { name: string; phone: string; address: string }) {}

const NOTICE_MS = 3000

export function ShippingAddressForm() {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    try {
      await saveShippingAddress({ name, phone, address })
    } catch {
      // shortcut: 저장 실패 안내는 요구사항에 없어 다루지 않는다. 실패 UI가 정해지면 여기서 보인다.
      return
    } finally {
      setSaving(false)
    }
    setSaved(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setSaved(false), NOTICE_MS)
  }

  return (
    <form onSubmit={(event) => void handleSubmit(event)}>
      <h2>배송지</h2>
      <TextField label="받는 분 이름" name="name" autoComplete="name" required value={name} onValueChange={setName} />
      <TextField label="연락처" name="phone" type="tel" autoComplete="tel" required value={phone} onValueChange={setPhone} />
      <TextField label="주소" name="address" autoComplete="street-address" required value={address} onValueChange={setAddress} />
      <Button type="submit" pending={saving} pendingLabel="저장 중">저장</Button>
      {/* Canon에 알림(feedback) 컴포넌트가 아직 없어 live region 요소로 둔다. */}
      <div role="status">{saved ? '배송지를 저장했습니다' : null}</div>
    </form>
  )
}
