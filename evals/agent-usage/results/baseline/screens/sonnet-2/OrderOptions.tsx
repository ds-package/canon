import { useState } from 'react'
import { NumberField, RadioGroup, RadioOption } from '@canon/react'
import './screens.css'

export function OrderOptions() {
  const [quantity, setQuantity] = useState<number | null>(1)
  const [delivery, setDelivery] = useState<string | null>('standard')

  return (
    <div className="screen">
      <NumberField
        label="수량"
        minValue={1}
        maxValue={10}
        step={1}
        value={quantity}
        onValueChange={setQuantity}
        description="1개에서 10개까지 선택할 수 있습니다."
      />
      <RadioGroup label="배송 방법" value={delivery} onValueChange={setDelivery}>
        <RadioOption value="standard">일반</RadioOption>
        <RadioOption value="express">빠른</RadioOption>
        <RadioOption value="dawn">새벽</RadioOption>
      </RadioGroup>
    </div>
  )
}
