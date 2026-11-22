import { useState } from 'react'
import { RadioGroup, RadioOption, Select, SelectItem } from '@canon/react'

const quantities = Array.from({ length: 10 }, (_, index) => String(index + 1))

const deliveryOptions = [
  { value: 'standard', label: '일반' },
  { value: 'fast', label: '빠른' },
  { value: 'dawn', label: '새벽' },
]

export function OrderOptions() {
  const [quantity, setQuantity] = useState<string | null>('1')
  const [delivery, setDelivery] = useState<string | null>('standard')

  return (
    <section aria-labelledby="order-options-title">
      <h1 id="order-options-title">주문 옵션</h1>
      <Select label="수량" value={quantity} onValueChange={setQuantity}>
        {quantities.map((value) => (
          <SelectItem key={value} id={value} textValue={`${value}개`}>
            {`${value}개`}
          </SelectItem>
        ))}
      </Select>
      <RadioGroup label="배송 방법" value={delivery} onValueChange={setDelivery}>
        {deliveryOptions.map((option) => (
          <RadioOption key={option.value} value={option.value}>
            {option.label}
          </RadioOption>
        ))}
      </RadioGroup>
    </section>
  )
}
