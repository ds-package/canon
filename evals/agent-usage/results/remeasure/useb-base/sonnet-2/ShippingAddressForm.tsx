import { useEffect, useState, type FormEvent } from 'react'
import { Button, TextField } from '@canon/react'

// 서버 호출은 아직 stub이다.
async function saveShippingAddress(address: { name: string; phone: string; address: string }) {}

export function ShippingAddressForm() {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  // 저장 성공 알림은 3초 뒤에 없앤다.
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
    } catch {
      // shortcut: 저장 실패 안내는 요구사항에 없어 다루지 않는다.
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <TextField label="받는 분 이름" name="name" autoComplete="name" required value={name} onValueChange={setName} />
      <TextField label="연락처" name="phone" type="tel" autoComplete="tel" inputMode="tel" required value={phone} onValueChange={setPhone} />
      <TextField label="주소" name="address" autoComplete="street-address" required value={address} onValueChange={setAddress} />
      <Button type="submit" pending={saving} pendingLabel="저장 중">저장</Button>
      {saved ? <p role="status">배송지를 저장했습니다</p> : null}
    </form>
  )
}
