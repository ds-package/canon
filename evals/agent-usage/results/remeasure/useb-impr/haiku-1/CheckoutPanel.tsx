import { useState } from 'react'
import { Button, Checkbox, NumberField, RadioGroup, RadioOption, Switch, TextArea } from '@canon/react'

// 서버 호출은 아직 stub이다.
async function saveShippingAlert(on: boolean) {}
async function placeOrder(order: { quantity: number; method: string; memo: string }) {}

export function CheckoutPanel() {
  const [quantity, setQuantity] = useState<number | null>(1)
  const [method, setMethod] = useState<string | null>('card')
  const [memo, setMemo] = useState('')
  const [shippingAlert, setShippingAlert] = useState(true)
  const [agreed, setAgreed] = useState(false)
  const [tried, setTried] = useState(false)

  return (
    <section>
      <h2>주문서</h2>
      <NumberField
        label="수량"
        description="1개에서 20개까지 주문할 수 있습니다."
        minValue={1}
        maxValue={20}
        step={1}
        value={quantity}
        onValueChange={setQuantity}
      />
      <RadioGroup label="결제 수단" description="결제 수단은 하나만 선택할 수 있습니다." value={method} onValueChange={setMethod}>
        <RadioOption value="card">신용카드</RadioOption>
        <RadioOption value="transfer">계좌이체</RadioOption>
        <RadioOption value="phone">휴대폰 결제</RadioOption>
      </RadioGroup>
      <TextArea
        label="배송 메모"
        description="공동현관 출입 방법, 경비실 보관 여부 등을 줄을 바꿔 여러 줄로 적을 수 있습니다."
        rows={3}
        value={memo}
        onValueChange={setMemo}
      />
      <Switch
        checked={shippingAlert}
        onCheckedChange={(on) => { setShippingAlert(on); void saveShippingAlert(on) }}
      >
        배송 상태 알림 받기
      </Switch>
      <Checkbox
        checked={agreed}
        onCheckedChange={setAgreed}
        invalid={tried && !agreed}
        errorMessage="결제하려면 구매 조건에 동의해야 합니다."
      >
        구매 조건을 확인했고 결제에 동의합니다
      </Checkbox>
      <Button
        onPress={() => {
          setTried(true)
          if (agreed && quantity !== null && method !== null) {
            void placeOrder({ quantity, method, memo })
          }
        }}
      >
        결제하기
      </Button>
    </section>
  )
}
