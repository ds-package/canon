import { useState } from 'react'
import { Button, NumberField, RadioGroup, RadioOption } from '@canon/react'

const stack = { display: 'flex', flexDirection: 'column', gap: 16 } as const

export function OrderSearchFilters() {
  const [status, setStatus] = useState<string | null>(null)
  const [maxAmount, setMaxAmount] = useState<number | null>(null)
  const [receiving, setReceiving] = useState<string | null>(null)

  return (
    <section style={stack}>
      <h2>주문 필터</h2>
      <RadioGroup label="주문 상태" value={status} onValueChange={setStatus}>
        <RadioOption value="paid">결제 완료</RadioOption>
        <RadioOption value="shipping">배송 중</RadioOption>
        <RadioOption value="delivered">배송 완료</RadioOption>
        <RadioOption value="canceled">취소</RadioOption>
      </RadioGroup>
      <div>
        <Button variant="quiet" size="sm" onPress={() => setStatus(null)}>상태 해제</Button>
      </div>
      <NumberField
        label="최대 결제 금액"
        description="비워 두면 금액 제한 없이 봅니다."
        minValue={0}
        formatOptions={{ style: 'currency', currency: 'KRW' }}
        value={maxAmount}
        onValueChange={setMaxAmount}
      />
      <RadioGroup label="수령 방법" value={receiving} onValueChange={setReceiving}>
        <RadioOption value="parcel">택배</RadioOption>
        <RadioOption value="quick">퀵</RadioOption>
        <RadioOption value="pickup">방문 수령</RadioOption>
      </RadioGroup>
    </section>
  )
}
