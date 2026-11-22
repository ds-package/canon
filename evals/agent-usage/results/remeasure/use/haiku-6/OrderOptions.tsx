import { useState } from 'react'
import { RadioGroup, RadioOption, Select, SelectItem } from '@canon/react'

type ShippingMethod = 'standard' | 'express' | 'dawn'

const quantities = Array.from({ length: 10 }, (_, index) => index + 1)

const shippingOptions: { value: ShippingMethod; label: string }[] = [
  { value: 'standard', label: '일반' },
  { value: 'express', label: '빠른' },
  { value: 'dawn', label: '새벽' },
]

export function OrderOptions() {
  // 기본값은 요구사항에 없어서 수량 1개, 일반 배송으로 둔다.
  const [quantity, setQuantity] = useState(1)
  const [shipping, setShipping] = useState<ShippingMethod>('standard')

  return (
    <section aria-labelledby="order-options-title">
      <h1 id="order-options-title">주문 옵션</h1>
      <Select
        label="수량"
        value={String(quantity)}
        onValueChange={(value) => {
          if (value !== null) setQuantity(Number(value))
        }}
      >
        {quantities.map((count) => (
          <SelectItem key={count} id={String(count)} textValue={`${count}개`}>
            {`${count}개`}
          </SelectItem>
        ))}
      </Select>
      <RadioGroup
        label="배송 방법"
        value={shipping}
        onValueChange={(value) => setShipping(value as ShippingMethod)}
      >
        {shippingOptions.map((option) => (
          <RadioOption key={option.value} value={option.value}>
            {option.label}
          </RadioOption>
        ))}
      </RadioGroup>
    </section>
  )
}
