import { useEffect, useState, type FormEvent } from 'react'
import { Button, TextField } from '@canon/react'

// 서버 호출은 아직 stub이다. 저장에 성공하면 true를 돌려준다.
async function saveShippingAddress(address: { recipient: string; phone: string; address: string }): Promise<boolean> {
  return true
}

const NOTICE_MS = 3000

export function ShippingAddressForm() {
  const [recipient, setRecipient] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  // 저장 성공할 때마다 증가하는 회차 번호다. 값이 바뀌면 알림 타이머가 새로 시작한다.
  const [noticeRound, setNoticeRound] = useState<number | null>(null)

  useEffect(() => {
    if (noticeRound === null) return
    const timer = window.setTimeout(() => setNoticeRound(null), NOTICE_MS)
    return () => window.clearTimeout(timer)
  }, [noticeRound])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const ok = await saveShippingAddress({ recipient, phone, address })
    if (ok) setNoticeRound((round) => (round ?? 0) + 1)
  }

  return (
    <section>
      <h2>배송지</h2>
      <form onSubmit={(event) => void handleSubmit(event)}>
        <TextField
          label="받는 분 이름"
          autoComplete="name"
          required
          value={recipient}
          onValueChange={setRecipient}
        />
        <TextField
          label="연락처"
          type="tel"
          autoComplete="tel"
          required
          value={phone}
          onValueChange={setPhone}
        />
        <TextField
          label="주소"
          autoComplete="street-address"
          required
          value={address}
          onValueChange={setAddress}
        />
        <Button type="submit">저장</Button>
      </form>
      {noticeRound !== null ? <p role="status">배송지를 저장했습니다</p> : null}
    </section>
  )
}
