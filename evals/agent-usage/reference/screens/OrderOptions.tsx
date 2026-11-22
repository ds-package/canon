import { useState } from 'react'
import { NumberField, RadioGroup, RadioOption } from '@canon/react'
export function OrderOptions() {
  const [qty, setQty] = useState<number | null>(1); const [ship, setShip] = useState<string | null>(null)
  return <div>
    <NumberField label="수량" minValue={1} maxValue={10} value={qty} onValueChange={setQty} />
    <RadioGroup label="배송 방법" value={ship} onValueChange={setShip}>
      <RadioOption value="standard">일반</RadioOption>
      <RadioOption value="express">빠른</RadioOption>
      <RadioOption value="dawn">새벽</RadioOption>
    </RadioGroup>
  </div>
}
