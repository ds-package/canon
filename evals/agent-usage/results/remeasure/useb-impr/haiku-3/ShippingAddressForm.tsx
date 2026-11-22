import { useEffect, useState, type FormEvent } from 'react'
import { Button, TextField } from '@canon/react'

// 서버 호출은 아직 stub이다. 저장에 성공하면 true를 돌려준다.
async function saveShippingAddress(address: { recipient: string; phone: string; address: string }): Promise<boolean> {
  return true
}

export function ShippingAddressForm() {
  const [recipient, setRecipient] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  // 알림은 3초 뒤에 사라진다. 다시 저장하면 타이머를 새로 시작한다.
  useEffect(() => {
    if (!saved) return
    const timer = window.setTimeout(() => setSaved(false), 3000)
    return () => window.clearTimeout(timer)
  }, [saved])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaved(false)
    setSaving(true)
    const ok = await saveShippingAddress({ recipient, phone, address })
    setSaving(false)
    if (ok) setSaved(true)
  }

  return (
    <form onSubmit={handleSubmit}>
      <TextField label="받는 분" autoComplete="name" required value={recipient} onValueChange={setRecipient} />
      <TextField label="연락처" type="tel" autoComplete="tel" required value={phone} onValueChange={setPhone} />
      <TextField label="주소" autoComplete="street-address" required value={address} onValueChange={setAddress} />
      <Button type="submit" pending={saving} pendingLabel="저장 중">저장</Button>
      {saved ? <p role="status">배송지를 저장했습니다</p> : null}
    </form>
  )
}
