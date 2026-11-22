import { useState } from 'react'
import { NumberField, RadioGroup, RadioOption } from '@canon/react'
import './screens.css'

type ShippingMethod = 'standard' | 'express' | 'dawn'

const shippingMethods: readonly ShippingMethod[] = ['standard', 'express', 'dawn']

function isShippingMethod(value: string): value is ShippingMethod {
  return (shippingMethods as readonly string[]).includes(value)
}

export function OrderOptions() {
  // NumberField의 빈 값은 0이 아니라 null이다.
  const [quantity, setQuantity] = useState<number | null>(1)
  const [shipping, setShipping] = useState<ShippingMethod>('standard')

  return (
    <section className="screen" aria-labelledby="order-options-title">
      <h2 className="screen-title" id="order-options-title">주문 옵션</h2>
      <NumberField
        label="수량"
        name="quantity"
        description="1개부터 10개까지 주문할 수 있습니다."
        minValue={1}
        maxValue={10}
        step={1}
        value={quantity}
        onValueChange={setQuantity}
      />
      <RadioGroup
        label="배송 방법"
        name="shipping"
        value={shipping}
        onValueChange={(value) => {
          if (isShippingMethod(value)) setShipping(value)
        }}
      >
        <RadioOption value="standard">일반 배송</RadioOption>
        <RadioOption value="express">빠른 배송</RadioOption>
        <RadioOption value="dawn">새벽 배송</RadioOption>
      </RadioGroup>
    </section>
  )
}
