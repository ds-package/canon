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
 * 주문 수량(1~10개)과 배송 방법(일반, 빠른, 새벽)을 고르는 화면.
 */
export function OrderOptions() {
  const [quantity, setQuantity] = useState<string | null>('1')
  const [delivery, setDelivery] = useState<DeliveryMethod>('standard')

  return (
    <section aria-labelledby="order-options-title">
      <h1 id="order-options-title">주문 옵션</h1>
      <Select
        label="수량"
        value={quantity}
        onValueChange={setQuantity}
      >
        {quantities.map((value) => (
          <SelectItem key={value} id={value}>{`${value}개`}</SelectItem>
        ))}
      </Select>
      <RadioGroup
        label="배송 방법"
        value={delivery}
        onValueChange={(value) => setDelivery(value as DeliveryMethod)}
      >
        {(Object.keys(deliveryLabels) as DeliveryMethod[]).map((method) => (
          <RadioOption key={method} value={method}>{deliveryLabels[method]}</RadioOption>
        ))}
      </RadioGroup>
      <p>
        {quantity ?? '1'}개, {deliveryLabels[delivery]} 배송
      </p>
    </section>
  )
}
