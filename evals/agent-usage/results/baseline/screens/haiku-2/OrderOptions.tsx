import { useState } from 'react'
import { RadioGroup, RadioOption, Select, SelectItem } from '@canon/react'

type ShippingMethod = 'standard' | 'fast' | 'dawn'

const quantities = Array.from({ length: 10 }, (_, index) => index + 1)

export function OrderOptions() {
  const [quantity, setQuantity] = useState(1)
  const [shipping, setShipping] = useState<ShippingMethod>('standard')

  return (
    <section>
      <h1>주문 옵션</h1>
      <Select
        label="수량"
        value={String(quantity)}
        onValueChange={(next) => {
          if (next) setQuantity(Number(next))
        }}
      >
        {quantities.map((count) => (
          <SelectItem key={count} id={String(count)}>
            {`${count}개`}
          </SelectItem>
        ))}
      </Select>
      <RadioGroup
        label="배송 방법"
        value={shipping}
        onValueChange={(next) => setShipping(next as ShippingMethod)}
      >
        <RadioOption value="standard">일반</RadioOption>
        <RadioOption value="fast">빠른</RadioOption>
        <RadioOption value="dawn">새벽</RadioOption>
      </RadioGroup>
    </section>
  )
}
