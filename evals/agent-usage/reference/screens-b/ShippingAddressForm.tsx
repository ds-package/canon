import { useEffect, useState } from 'react'
import { Button, TextField } from '@canon/react'
async function saveAddress(address: { name: string; phone: string; address: string }) {}
export function ShippingAddressForm() {
  const [name, setName] = useState(''); const [phone, setPhone] = useState(''); const [address, setAddress] = useState('')
  const [saved, setSaved] = useState(false); const [pending, setPending] = useState(false)
  useEffect(() => { if (!saved) return; const timer = setTimeout(() => setSaved(false), 3000); return () => clearTimeout(timer) }, [saved])
  return <section>
    <TextField label="받는 분 이름" value={name} onValueChange={setName} />
    <TextField label="연락처" type="tel" autoComplete="tel" value={phone} onValueChange={setPhone} />
    <TextField label="주소" autoComplete="street-address" value={address} onValueChange={setAddress} />
    <Button pending={pending} onPress={async () => { setPending(true); await saveAddress({ name, phone, address }); setPending(false); setSaved(true) }}>저장</Button>
    {saved ? <p role="status" style={{ position: 'fixed', bottom: 'var(--spacing-200)', background: 'var(--semantic-surface-default)', color: 'var(--semantic-text-default)' }}>배송지를 저장했습니다</p> : null}
  </section>
}
