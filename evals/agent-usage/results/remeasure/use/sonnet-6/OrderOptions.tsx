import { useState } from 'react'
import { NumberField, RadioGroup, RadioOption } from '@canon/react'

export function OrderOptions() {
  const [quantity, setQuantity] = useState<number | null>(1)
  const [shipping, setShipping] = useState<string | null>('standard')

  return (
    <section style={{ display: 'grid', gap: 16, maxWidth: 400 }}>
      <NumberField label="수량" minValue={1} maxValue={10} step={1} value={quantity} onValueChange={setQuantity} />
      <RadioGroup label="배송 방법" value={shipping} onValueChange={setShipping}>
        <RadioOption value="standard">일반</RadioOption>
        <RadioOption value="express">빠른</RadioOption>
        <RadioOption value="dawn">새벽</RadioOption>
      </RadioGroup>
    </section>
  )
}
