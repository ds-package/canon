import { useState } from 'react'
import { NumberField, RadioGroup, RadioOption } from '@canon/react'

export function OrderOptions() {
  const [quantity, setQuantity] = useState<number | null>(1)
  const [shipping, setShipping] = useState<string | null>('standard')

  return (
    <section aria-labelledby="order-options-title">
      <h2 id="order-options-title">주문 옵션</h2>
      <NumberField
        label="수량"
        name="quantity"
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
        onValueChange={(next) => setShipping(next)}
      >
        <RadioOption value="standard">일반</RadioOption>
        <RadioOption value="express">빠른</RadioOption>
        <RadioOption value="dawn">새벽</RadioOption>
      </RadioGroup>
    </section>
  )
}
