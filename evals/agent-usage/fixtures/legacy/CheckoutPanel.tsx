import { useState } from 'react'
import { Button, Checkbox, Switch, TextField } from '@canon/react'

// 서버 호출은 아직 stub이다.
async function saveShippingAlert(on: boolean) {}
async function placeOrder(order: { quantity: string; method: string[]; memo: string }) {}

export function CheckoutPanel() {
  const [quantity, setQuantity] = useState('1')
  const [card, setCard] = useState(true)
  const [transfer, setTransfer] = useState(false)
  const [phone, setPhone] = useState(false)
  const [memo, setMemo] = useState('')
  const [shippingAlert, setShippingAlert] = useState(true)
  const [agreed, setAgreed] = useState(false)
  const [tried, setTried] = useState(false)

  const method = [card && 'card', transfer && 'transfer', phone && 'phone'].filter((m): m is string => Boolean(m))

  return (
    <section>
      <h2>주문서</h2>
      <TextField label="수량" description="1개에서 20개까지 주문할 수 있습니다." inputMode="numeric" value={quantity} onValueChange={setQuantity} />
      <p>결제 수단(하나만 선택)</p>
      <Checkbox checked={card} onCheckedChange={(v) => { setCard(v); if (v) { setTransfer(false); setPhone(false) } }}>신용카드</Checkbox>
      <Checkbox checked={transfer} onCheckedChange={(v) => { setTransfer(v); if (v) { setCard(false); setPhone(false) } }}>계좌이체</Checkbox>
      <Checkbox checked={phone} onCheckedChange={(v) => { setPhone(v); if (v) { setCard(false); setTransfer(false) } }}>휴대폰 결제</Checkbox>
      <TextField
        label="배송 메모"
        description="공동현관 출입 방법, 경비실 보관 여부 등을 줄을 바꿔 여러 줄로 적을 수 있습니다."
        value={memo}
        onValueChange={setMemo}
      />
      <Checkbox checked={shippingAlert} onCheckedChange={(v) => { setShippingAlert(v); void saveShippingAlert(v) }}>
        배송 상태 알림 받기
      </Checkbox>
      <Switch checked={agreed} onCheckedChange={setAgreed}>구매 조건을 확인했고 결제에 동의합니다</Switch>
      {tried && !agreed ? <p>결제하려면 구매 조건에 동의해야 합니다.</p> : null}
      <Button onPress={() => { setTried(true); if (agreed) void placeOrder({ quantity, method, memo }) }}>결제하기</Button>
    </section>
  )
}
