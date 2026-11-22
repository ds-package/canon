import { useState } from 'react'
import { RadioGroup, RadioOption, Select, SelectItem } from '@canon/react'

type DeliveryMethod = 'normal' | 'fast' | 'dawn'

const QUANTITIES = Array.from({ length: 10 }, (_, index) => String(index + 1))

const DELIVERY_METHODS: { value: DeliveryMethod; label: string }[] = [
  { value: 'normal', label: '일반' },
  { value: 'fast', label: '빠른' },
  { value: 'dawn', label: '새벽' },
]

function isDeliveryMethod(value: string): value is DeliveryMethod {
  return DELIVERY_METHODS.some((method) => method.value === value)
}

export function OrderOptions() {
  const [quantity, setQuantity] = useState<string | null>('1')
  const [delivery, setDelivery] = useState<DeliveryMethod>('normal')

  return (
    <section>
      <h1>주문 옵션</h1>
      <Select
        label="수량"
        value={quantity}
        onValueChange={setQuantity}
      >
        {QUANTITIES.map((count) => (
          <SelectItem key={count} id={count}>
            {`${count}개`}
          </SelectItem>
        ))}
      </Select>
      <RadioGroup
        label="배송 방법"
        value={delivery}
        onValueChange={(value) => {
          if (isDeliveryMethod(value)) setDelivery(value)
        }}
      >
        {DELIVERY_METHODS.map((method) => (
          <RadioOption key={method.value} value={method.value}>
            {method.label}
          </RadioOption>
        ))}
      </RadioGroup>
    </section>
  )
}
