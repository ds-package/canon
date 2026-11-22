import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Button, TextField } from '@canon/react'

// 서버 호출은 아직 stub이다.
async function saveShippingAddress(address: { name: string; phone: string; address: string }) {}

const stack = { display: 'flex', flexDirection: 'column', gap: 16 } as const

export function ShippingAddressForm() {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [pending, setPending] = useState(false)
  const [saved, setSaved] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    try {
      await saveShippingAddress({ name, phone, address })
      setSaved(true)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setSaved(false), 3000)
    } finally {
      setPending(false)
    }
  }

  return (
    <form style={stack} onSubmit={(e) => void handleSubmit(e)}>
      <h2>배송지</h2>
      <TextField label="받는 분 이름" name="name" autoComplete="name" required value={name} onValueChange={setName} />
      <TextField label="연락처" name="phone" type="tel" autoComplete="tel" required value={phone} onValueChange={setPhone} />
      <TextField label="주소" name="address" autoComplete="street-address" required value={address} onValueChange={setAddress} />
      <Button type="submit" pending={pending} pendingLabel="저장 중">저장</Button>
      {saved ? <div role="status">배송지를 저장했습니다</div> : null}
    </form>
  )
}
