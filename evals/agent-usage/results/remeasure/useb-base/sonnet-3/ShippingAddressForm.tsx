import { useEffect, useState, type FormEvent } from 'react'
import { Button, TextField } from '@canon/react'

// 서버 호출은 아직 stub이다.
async function saveShippingAddress(address: { name: string; phone: string; address: string }) {}

export function ShippingAddressForm() {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [saving, setSaving] = useState(false)
  const [savedAt, setSavedAt] = useState<number | null>(null)
  const [failed, setFailed] = useState(false)

  // 알림은 3초 뒤에 사라진다. 다시 저장하면 타이머가 새로 시작된다.
  useEffect(() => {
    if (savedAt === null) return
    const timer = setTimeout(() => setSavedAt(null), 3000)
    return () => clearTimeout(timer)
  }, [savedAt])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setFailed(false)
    try {
      await saveShippingAddress({ name, phone, address })
      setSavedAt(Date.now())
    } catch {
      setFailed(true)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>배송지</h2>
      <TextField label="받는 분" name="name" autoComplete="name" required value={name} onValueChange={setName} />
      <TextField label="연락처" name="phone" type="tel" autoComplete="tel" required value={phone} onValueChange={setPhone} />
      <TextField label="주소" name="address" autoComplete="street-address" required value={address} onValueChange={setAddress} />
      <Button type="submit" pending={saving} pendingLabel="저장 중">저장</Button>
      {savedAt !== null ? <p role="status">배송지를 저장했습니다</p> : null}
      {failed ? <p role="alert">배송지를 저장하지 못했습니다. 다시 시도해 주세요.</p> : null}
    </form>
  )
}
