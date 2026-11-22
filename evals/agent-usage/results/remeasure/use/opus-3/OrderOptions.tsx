import { useState } from 'react'
import { NumberField, RadioGroup, RadioOption } from '@canon/react'
import './screens.css'

type ShippingMethod = 'standard' | 'express' | 'dawn'

function isShippingMethod(value: string): value is ShippingMethod {
  return value === 'standard' || value === 'express' || value === 'dawn'
}

/** 주문 수량(1~10개)과 배송 방법을 고르는 화면이다. */
export function OrderOptions() {
  const [quantity, setQuantity] = useState<number | null>(1)
  const [shipping, setShipping] = useState<ShippingMethod>('standard')

  return (
    <section className="screen" aria-labelledby="order-options-title">
      <h1 id="order-options-title">주문 옵션</h1>
      <NumberField
        label="수량"
        name="quantity"
        minValue={1}
        maxValue={10}
        step={1}
        required
        value={quantity}
        onValueChange={setQuantity}
        description="1개부터 10개까지 주문할 수 있습니다."
      />
      <RadioGroup
        label="배송 방법"
        name="shipping"
        required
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
