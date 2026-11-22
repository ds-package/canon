import { useState } from 'react'
import { NumberField, RadioGroup, RadioOption } from '@canon/react'
import './screens.css'

type ShippingMethod = 'standard' | 'express' | 'dawn'

function isShippingMethod(value: string): value is ShippingMethod {
  return value === 'standard' || value === 'express' || value === 'dawn'
}

export function OrderOptions() {
  const [quantity, setQuantity] = useState<number | null>(1)
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>('standard')

  return (
    <section className="screen" aria-labelledby="order-options-title">
      <h1 id="order-options-title" className="screen-title">주문 옵션</h1>
      <div className="screen-stack">
        <NumberField
          label="수량"
          name="quantity"
          minValue={1}
          maxValue={10}
          step={1}
          description="1개부터 10개까지 주문할 수 있습니다."
          value={quantity}
          onValueChange={setQuantity}
        />
        <RadioGroup
          label="배송 방법"
          name="shippingMethod"
          value={shippingMethod}
          onValueChange={(value) => {
            if (isShippingMethod(value)) setShippingMethod(value)
          }}
        >
          <RadioOption value="standard">일반 배송</RadioOption>
          <RadioOption value="express">빠른 배송</RadioOption>
          <RadioOption value="dawn">새벽 배송</RadioOption>
        </RadioGroup>
      </div>
    </section>
  )
}
