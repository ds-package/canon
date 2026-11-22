import { useState } from 'react'
import { RadioGroup, RadioOption, Select, SelectItem } from '@canon/react'

export type DeliveryMethod = 'standard' | 'express' | 'dawn'

const quantities = Array.from({ length: 10 }, (_, index) => String(index + 1))

const deliveryOptions: { value: DeliveryMethod; label: string }[] = [
  { value: 'standard', label: '일반' },
  { value: 'express', label: '빠른' },
  { value: 'dawn', label: '새벽' },
]

export function OrderOptions() {
  const [quantity, setQuantity] = useState<string | null>('1')
  const [delivery, setDelivery] = useState<DeliveryMethod>('standard')

  return (
    <main>
      <h1>주문 옵션</h1>
      <div style={{ display: 'grid', gap: '24px', maxWidth: '360px' }}>
        <Select
          label="수량"
          value={quantity}
          onValueChange={setQuantity}
        >
          {quantities.map((value) => (
            <SelectItem key={value} id={value}>
              {`${value}개`}
            </SelectItem>
          ))}
        </Select>
        <RadioGroup
          label="배송 방법"
          value={delivery}
          onValueChange={(value) => setDelivery(value as DeliveryMethod)}
        >
          {deliveryOptions.map((option) => (
            <RadioOption key={option.value} value={option.value}>
              {option.label}
            </RadioOption>
          ))}
        </RadioGroup>
      </div>
    </main>
  )
}
