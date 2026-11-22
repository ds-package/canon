import { useState } from 'react'
import { RadioGroup, RadioOption, Select, SelectItem } from '@canon/react'

export type ShippingMethod = 'standard' | 'fast' | 'dawn'

export interface OrderOptionsValue {
  quantity: number
  shipping: ShippingMethod
}

const quantities = Array.from({ length: 10 }, (_, index) => index + 1)

/**
 * 주문 옵션을 고르는 화면이다. 수량은 1개에서 10개까지, 배송 방법은 일반, 빠른, 새벽 중 하나다.
 * 값이 바뀔 때마다 `onChange`로 알린다. 서버 저장은 아직 정해지지 않았으므로 하지 않는다.
 */
export function OrderOptions({ onChange }: { onChange?: (value: OrderOptionsValue) => void }) {
  const [quantity, setQuantity] = useState<number>(1)
  const [shipping, setShipping] = useState<ShippingMethod>('standard')

  function update(next: OrderOptionsValue) {
    setQuantity(next.quantity)
    setShipping(next.shipping)
    onChange?.(next)
  }

  return (
    <section aria-labelledby="order-options-title">
      <h1 id="order-options-title">주문 옵션</h1>
      <Select
        label="수량"
        value={String(quantity)}
        onValueChange={(id) => {
          if (id !== null) update({ quantity: Number(id), shipping })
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
        onValueChange={(value) => update({ quantity, shipping: value as ShippingMethod })}
      >
        <RadioOption value="standard">일반</RadioOption>
        <RadioOption value="fast">빠른</RadioOption>
        <RadioOption value="dawn">새벽</RadioOption>
      </RadioGroup>
    </section>
  )
}
