import { useState } from 'react'
import { Button, Checkbox, NumberField, RadioGroup, RadioOption } from '@canon/react'

type OrderStatus = 'paid' | 'shipping' | 'delivered' | 'canceled'

const statusOptions: { value: OrderStatus; label: string }[] = [
  { value: 'paid', label: '결제 완료' },
  { value: 'shipping', label: '배송 중' },
  { value: 'delivered', label: '배송 완료' },
  { value: 'canceled', label: '취소' },
]

export function OrderSearchFilters() {
  // 빈 배열은 상태를 고르지 않은 상태다.
  const [statuses, setStatuses] = useState<OrderStatus[]>([])
  // null은 금액 제한 없음이다.
  const [maxAmount, setMaxAmount] = useState<number | null>(null)
  // null은 수령 방법을 고르지 않은 상태다.
  const [delivery, setDelivery] = useState<string | null>(null)

  function toggleStatus(status: OrderStatus, on: boolean) {
    setStatuses((current) => (on ? [...current, status] : current.filter((s) => s !== status)))
  }

  return (
    <section>
      <h2>주문 내역 필터</h2>
      <fieldset>
        <legend>주문 상태</legend>
        {statusOptions.map((option) => (
          <Checkbox
            key={option.value}
            checked={statuses.includes(option.value)}
            onCheckedChange={(on) => toggleStatus(option.value, on)}
          >
            {option.label}
          </Checkbox>
        ))}
        <Button variant="quiet" onPress={() => setStatuses([])}>상태 해제</Button>
      </fieldset>
      <NumberField
        label="최대 결제 금액"
        description="비워 두면 금액 제한 없이 봅니다."
        formatOptions={{ style: 'currency', currency: 'KRW' }}
        value={maxAmount}
        onValueChange={setMaxAmount}
      />
      <RadioGroup label="수령 방법" value={delivery} onValueChange={setDelivery}>
        <RadioOption value="parcel">택배</RadioOption>
        <RadioOption value="quick">퀵</RadioOption>
        <RadioOption value="visit">방문 수령</RadioOption>
      </RadioGroup>
    </section>
  )
}
