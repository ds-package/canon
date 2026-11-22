import { useState } from 'react'
import { RadioGroup, RadioOption, Select, SelectItem } from '@canon/react'
import './screens.css'

type DeliveryMethod = 'standard' | 'express' | 'dawn'

const QUANTITIES = Array.from({ length: 10 }, (_, index) => index + 1)

const DELIVERY_LABELS: Record<DeliveryMethod, string> = {
  standard: '일반',
  express: '빠른',
  dawn: '새벽',
}

export function OrderOptions() {
  const [quantity, setQuantity] = useState(1)
  const [delivery, setDelivery] = useState<DeliveryMethod>('standard')

  return (
    <section className="screen">
      <h1>주문 옵션</h1>
      <Select
        label="수량"
        name="quantity"
        value={String(quantity)}
        onValueChange={(id) => {
          if (id !== null) setQuantity(Number(id))
        }}
      >
        {QUANTITIES.map((count) => (
          <SelectItem key={count} id={String(count)}>
            {`${count}개`}
          </SelectItem>
        ))}
      </Select>
      <RadioGroup
        label="배송 방법"
        name="delivery"
        value={delivery}
        onValueChange={(value) => setDelivery(value as DeliveryMethod)}
      >
        {(Object.keys(DELIVERY_LABELS) as DeliveryMethod[]).map((method) => (
          <RadioOption key={method} value={method}>
            {DELIVERY_LABELS[method]}
          </RadioOption>
        ))}
      </RadioGroup>
      <p>
        선택: {quantity}개, {DELIVERY_LABELS[delivery]} 배송
      </p>
    </section>
  )
}
