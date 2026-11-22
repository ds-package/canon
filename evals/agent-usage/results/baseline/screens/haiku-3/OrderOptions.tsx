import { useState } from 'react'
import { RadioGroup, RadioOption, Select, SelectItem } from '@canon/react'

type DeliveryMethod = 'standard' | 'fast' | 'dawn'

const quantities = Array.from({ length: 10 }, (_, index) => String(index + 1))

export function OrderOptions() {
  const [quantity, setQuantity] = useState<string | null>('1')
  const [delivery, setDelivery] = useState<DeliveryMethod>('standard')

  return (
    <main>
      <h1>주문 옵션</h1>
      <Select
        label="수량"
        value={quantity}
        onValueChange={setQuantity}
      >
        {quantities.map((value) => (
          <SelectItem key={value} id={value}>{value}개</SelectItem>
        ))}
      </Select>
      <RadioGroup
        label="배송 방법"
        value={delivery}
        onValueChange={(value) => setDelivery(value as DeliveryMethod)}
      >
        <RadioOption value="standard">일반</RadioOption>
        <RadioOption value="fast">빠른</RadioOption>
        <RadioOption value="dawn">새벽</RadioOption>
      </RadioGroup>
    </main>
  )
}
