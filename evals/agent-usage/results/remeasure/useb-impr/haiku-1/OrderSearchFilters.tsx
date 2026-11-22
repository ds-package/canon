import { useState } from 'react'
import { Button, Checkbox, NumberField, RadioGroup, RadioOption } from '@canon/react'

export type OrderStatus = 'paid' | 'shipping' | 'delivered' | 'canceled'
export type DeliveryMethod = 'parcel' | 'quick' | 'visit'

export interface OrderSearchFilterValues {
  statuses: OrderStatus[]
  maxAmount: number | null
  delivery: DeliveryMethod | null
}

// 서버 호출은 아직 stub이다.
async function searchOrders(filters: OrderSearchFilterValues) {}

const STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: 'paid', label: '결제 완료' },
  { value: 'shipping', label: '배송 중' },
  { value: 'delivered', label: '배송 완료' },
  { value: 'canceled', label: '취소' },
]

export function OrderSearchFilters() {
  const [statuses, setStatuses] = useState<OrderStatus[]>([])
  const [maxAmount, setMaxAmount] = useState<number | null>(null)
  const [delivery, setDelivery] = useState<DeliveryMethod | null>(null)

  function toggleStatus(status: OrderStatus, selected: boolean) {
    setStatuses((current) =>
      selected ? [...current.filter((s) => s !== status), status] : current.filter((s) => s !== status),
    )
  }

  return (
    <section>
      <h2>주문 내역 필터</h2>
      <fieldset>
        <legend>주문 상태</legend>
        {STATUS_OPTIONS.map((option) => (
          <Checkbox
            key={option.value}
            checked={statuses.includes(option.value)}
            onCheckedChange={(selected) => toggleStatus(option.value, selected)}
          >
            {option.label}
          </Checkbox>
        ))}
        <Button variant="quiet" disabled={statuses.length === 0} onPress={() => setStatuses([])}>
          상태 해제
        </Button>
      </fieldset>
      <NumberField
        label="최대 결제 금액"
        description="비워 두면 금액 제한 없이 봅니다."
        minValue={0}
        step={1000}
        formatOptions={{ style: 'currency', currency: 'KRW', maximumFractionDigits: 0 }}
        value={maxAmount}
        onValueChange={setMaxAmount}
      />
      <RadioGroup
        label="수령 방법"
        value={delivery}
        onValueChange={(next) => setDelivery(next as DeliveryMethod)}
      >
        <RadioOption value="parcel">택배</RadioOption>
        <RadioOption value="quick">퀵</RadioOption>
        <RadioOption value="visit">방문 수령</RadioOption>
      </RadioGroup>
      <Button onPress={() => void searchOrders({ statuses, maxAmount, delivery })}>주문 찾기</Button>
    </section>
  )
}
