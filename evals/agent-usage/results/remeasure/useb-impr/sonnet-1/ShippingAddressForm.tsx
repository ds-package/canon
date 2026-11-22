import { useEffect, useState, type FormEvent } from 'react'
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

  // 알림은 3초 뒤 사라진다. 다시 저장하면 타이머가 새로 시작된다.
  useEffect(() => {
    if (!saved) return
    const timer = setTimeout(() => setSaved(false), NOTICE_MS)
    return () => clearTimeout(timer)
  }, [saved])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    try {
      await saveShippingAddress({ name, phone, address })
      setSaved(true)
    } catch {
      setSaved(false)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={(event) => void handleSubmit(event)}>
      <h2>배송지</h2>
      <TextField label="받는 분" name="name" autoComplete="name" required value={name} onValueChange={setName} />
      <TextField label="연락처" name="phone" type="tel" autoComplete="tel" required value={phone} onValueChange={setPhone} />
      <TextField label="주소" name="address" autoComplete="street-address" required value={address} onValueChange={setAddress} />
      <Button type="submit" pending={saving} pendingLabel="저장 중">저장</Button>
      {/* Canon에는 아직 Alert 컴포넌트가 없어 상태 알림을 role="status"로 직접 둔다. */}
      <div role="status">{saved ? '배송지를 저장했습니다' : null}</div>
    </form>
  )
}
