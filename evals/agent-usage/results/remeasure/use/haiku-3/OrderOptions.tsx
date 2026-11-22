import { useState } from 'react'
import { RadioGroup, RadioOption, Select, SelectItem } from '@canon/react'

type DeliveryMethod = 'standard' | 'fast' | 'dawn'

const quantities = Array.from({ length: 10 }, (_, index) => String(index + 1))

const deliveryLabels: Record<DeliveryMethod, string> = {
  standard: '일반',
  fast: '빠른',
  dawn: '새벽',
}

/**
 * 주문 수량(1~10개)과 배송 방법(일반, 빠른, 새벽)을 고르는 화면이다.
 */
export function OrderOptions() {
  const [quantity, setQuantity] = useState<string>('1')
  const [delivery, setDelivery] = useState<DeliveryMethod>('standard')

  return (
    <main>
      <h1>주문 옵션</h1>
      <Select
        label="수량"
        name="quantity"
        value={quantity}
        onValueChange={(next) => {
          if (next !== null) setQuantity(next)
        }}
      >
        {quantities.map((value) => (
          <SelectItem key={value} id={value}>
            {`${value}개`}
          </SelectItem>
        ))}
      </Select>
      <RadioGroup
        label="배송 방법"
        name="delivery"
        value={delivery}
        onValueChange={(next) => setDelivery(next as DeliveryMethod)}
      >
        <RadioOption value="standard">{deliveryLabels.standard}</RadioOption>
        <RadioOption value="fast">{deliveryLabels.fast}</RadioOption>
        <RadioOption value="dawn">{deliveryLabels.dawn}</RadioOption>
      </RadioGroup>
      <p>
        {`${quantity}개, ${deliveryLabels[delivery]} 배송`}
      </p>
    </main>
  )
}
