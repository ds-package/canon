import { useState } from 'react'
import { Button, NumberField, RadioGroup, RadioOption, Select, SelectItem } from '@canon/react'

export function OrderSearchFilters() {
  const [status, setStatus] = useState<string | null>(null)
  const [maxAmount, setMaxAmount] = useState<number | null>(null)
  const [receiveMethod, setReceiveMethod] = useState<string | null>(null)

  return (
    <section>
      <h2>주문 내역 필터</h2>
      <Select label="주문 상태" placeholder="전체" value={status} onValueChange={setStatus}>
        <SelectItem id="paid">결제 완료</SelectItem>
        <SelectItem id="shipping">배송 중</SelectItem>
        <SelectItem id="delivered">배송 완료</SelectItem>
        <SelectItem id="canceled">취소</SelectItem>
      </Select>
      <Button variant="quiet" onPress={() => setStatus(null)}>상태 해제</Button>
      <NumberField
        label="최대 결제 금액"
        description="비워 두면 금액 제한 없이 봅니다."
        minValue={0}
        formatOptions={{ style: 'currency', currency: 'KRW' }}
        value={maxAmount}
        onValueChange={setMaxAmount}
      />
      <RadioGroup label="수령 방법" value={receiveMethod} onValueChange={setReceiveMethod}>
        <RadioOption value="parcel">택배</RadioOption>
        <RadioOption value="quick">퀵</RadioOption>
        <RadioOption value="pickup">방문 수령</RadioOption>
      </RadioGroup>
    </section>
  )
}
