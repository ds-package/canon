import { useState } from 'react'
import { RadioGroup, RadioOption, Select, SelectItem } from '@canon/react'

const deliveryMethods = ['standard', 'fast', 'dawn'] as const

export type DeliveryMethod = (typeof deliveryMethods)[number]

function isDeliveryMethod(value: string): value is DeliveryMethod {
  return (deliveryMethods as readonly string[]).includes(value)
}

const quantities = Array.from({ length: 10 }, (_, index) => String(index + 1))

export function OrderOptions() {
  const [quantity, setQuantity] = useState<string>('1')
  const [delivery, setDelivery] = useState<DeliveryMethod>('standard')

  return (
    <main>
      <h1>주문 옵션</h1>
      <Select
        label="수량"
        value={quantity}
        onValueChange={(value) => {
          if (value !== null) setQuantity(value)
        }}
      >
        {quantities.map((count) => (
          <SelectItem key={count} id={count} textValue={`${count}개`}>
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
        <RadioOption value="standard">일반</RadioOption>
        <RadioOption value="fast">빠른</RadioOption>
        <RadioOption value="dawn">새벽</RadioOption>
      </RadioGroup>
    </main>
  )
}
