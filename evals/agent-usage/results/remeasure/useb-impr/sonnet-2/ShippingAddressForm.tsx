import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Button, TextField } from '@canon/react'

// 서버 호출은 아직 stub이다.
async function saveShippingAddress(address: { name: string; phone: string; address: string }) {}

export function ShippingAddressForm() {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  // 알림은 3초 뒤에 사라진다.
  useEffect(() => {
    if (!saved) return
    const timer = setTimeout(() => setSaved(false), 3000)
    return () => clearTimeout(timer)
  }, [saved])

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSaving(true)
    try {
      await saveShippingAddress({ name, phone, address })
      setSaved(true)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)}>
      <h2>배송지</h2>
      <TextField label="받는 분 이름" name="name" autoComplete="name" required value={name} onValueChange={setName} />
      <TextField label="연락처" name="phone" type="tel" autoComplete="tel" inputMode="tel" required value={phone} onValueChange={setPhone} />
      <TextField label="주소" name="address" autoComplete="street-address" required value={address} onValueChange={setAddress} />
      <Button type="submit" pending={saving} pendingLabel="저장 중">저장</Button>
      {/* shortcut: Canon에 Alert가 아직 없어 role="status" 요소로 둔다. Alert가 생기면 교체한다. */}
      {saved ? <p role="status">배송지를 저장했습니다</p> : null}
    </form>
  )
}
