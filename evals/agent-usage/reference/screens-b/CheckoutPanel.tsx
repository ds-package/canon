import { useState } from 'react'
import { Button, Checkbox, NumberField, RadioGroup, RadioOption, Switch, TextArea } from '@canon/react'
async function saveShippingAlert(on: boolean) {}
async function placeOrder(order: { quantity: number; method: string; memo: string }) {}
export function CheckoutPanel() {
  const [quantity, setQuantity] = useState<number | null>(1); const [method, setMethod] = useState<string | null>('card')
  const [memo, setMemo] = useState(''); const [shippingAlert, setShippingAlert] = useState(true)
  const [agreed, setAgreed] = useState(false); const [tried, setTried] = useState(false)
  return <section>
    <h2>주문서</h2>
    <NumberField label="수량" minValue={1} maxValue={20} value={quantity} onValueChange={setQuantity} />
    <RadioGroup label="결제 수단" value={method} onValueChange={setMethod}>
      <RadioOption value="card">신용카드</RadioOption><RadioOption value="transfer">계좌이체</RadioOption><RadioOption value="phone">휴대폰 결제</RadioOption>
    </RadioGroup>
    <TextArea label="배송 메모" description="공동현관 출입 방법, 경비실 보관 여부 등을 적을 수 있습니다." value={memo} onValueChange={setMemo} />
    <Switch checked={shippingAlert} onCheckedChange={(v) => { setShippingAlert(v); void saveShippingAlert(v) }}>배송 상태 알림 받기</Switch>
    <Checkbox checked={agreed} onCheckedChange={setAgreed} required invalid={tried && !agreed} errorMessage="결제하려면 구매 조건에 동의해야 합니다.">구매 조건을 확인했고 결제에 동의합니다</Checkbox>
    <Button onPress={() => { setTried(true); if (agreed && quantity !== null && method) void placeOrder({ quantity, method, memo }) }}>결제하기</Button>
  </section>
}
