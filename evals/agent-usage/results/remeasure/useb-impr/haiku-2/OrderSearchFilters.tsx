import { useState } from 'react'
import { Button, Checkbox, NumberField, RadioGroup, RadioOption } from '@canon/react'

const STATUSES = [
  { id: 'paid', label: '결제 완료' },
  { id: 'shipping', label: '배송 중' },
  { id: 'delivered', label: '배송 완료' },
  { id: 'canceled', label: '취소' },
] as const

export function OrderSearchFilters() {
  const [statuses, setStatuses] = useState<string[]>([])
  const [maxPrice, setMaxPrice] = useState<number | null>(null)
  const [method, setMethod] = useState<string | null>(null)

  function toggleStatus(id: string, next: boolean) {
    setStatuses((current) => (next ? [...current, id] : current.filter((item) => item !== id)))
  }

  return (
    <section>
      <h2>주문 내역 필터</h2>
      <div role="group" aria-labelledby="order-status-label">
        <p id="order-status-label">주문 상태</p>
        {STATUSES.map((status) => (
          <Checkbox
            key={status.id}
            checked={statuses.includes(status.id)}
            onCheckedChange={(next) => toggleStatus(status.id, next)}
          >
            {status.label}
          </Checkbox>
        ))}
        <Button variant="quiet" onPress={() => setStatuses([])}>상태 해제</Button>
      </div>
      <NumberField
        label="최대 결제 금액"
        description="비워 두면 금액 제한 없이 표시합니다."
        minValue={0}
        formatOptions={{ style: 'currency', currency: 'KRW', maximumFractionDigits: 0 }}
        value={maxPrice}
        onValueChange={setMaxPrice}
      />
      <RadioGroup label="수령 방법" value={method} onValueChange={setMethod}>
        <RadioOption value="parcel">택배</RadioOption>
        <RadioOption value="quick">퀵</RadioOption>
        <RadioOption value="pickup">방문 수령</RadioOption>
      </RadioGroup>
    </section>
  )
}
