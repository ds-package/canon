import { useState } from 'react'
import { Button, Checkbox, NumberField, RadioGroup, RadioOption } from '@canon/react'

// 서버 호출은 아직 stub이다.
async function searchOrders(filters: OrderFilters) {}

type OrderStatus = 'paid' | 'shipping' | 'delivered' | 'canceled'
type DeliveryMethod = 'parcel' | 'quick' | 'pickup'

interface OrderFilters {
  statuses: OrderStatus[]
  maxAmount: number | null
  deliveryMethod: DeliveryMethod | null
}

const STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: 'paid', label: '결제 완료' },
  { value: 'shipping', label: '배송 중' },
  { value: 'delivered', label: '배송 완료' },
  { value: 'canceled', label: '취소' },
]

// 여러 상태를 각각 고르므로 Checkbox를 쓴다. 빈 배열이 "상태를 고르지 않음"이다.
// 수령 방법은 하나만 고르므로 RadioGroup을 쓰고, 처음에는 null(미선택)이다.
export function OrderSearchFilters() {
  const [statuses, setStatuses] = useState<OrderStatus[]>([])
  const [maxAmount, setMaxAmount] = useState<number | null>(null)
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod | null>(null)

  function toggleStatus(status: OrderStatus, on: boolean) {
    setStatuses((prev) => (on ? [...prev.filter((s) => s !== status), status] : prev.filter((s) => s !== status)))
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
            onCheckedChange={(on) => toggleStatus(option.value, on)}
          >
            {option.label}
          </Checkbox>
        ))}
        <Button variant="quiet" size="sm" onPress={() => setStatuses([])}>상태 해제</Button>
      </fieldset>
      <NumberField
        label="최대 결제 금액"
        description="비워 두면 금액 제한 없이 조회합니다."
        minValue={0}
        formatOptions={{ style: 'currency', currency: 'KRW' }}
        value={maxAmount}
        onValueChange={setMaxAmount}
      />
      <RadioGroup label="수령 방법" value={deliveryMethod} onValueChange={(v) => setDeliveryMethod(v as DeliveryMethod)}>
        <RadioOption value="parcel">택배</RadioOption>
        <RadioOption value="quick">퀵</RadioOption>
        <RadioOption value="pickup">방문 수령</RadioOption>
      </RadioGroup>
      <Button onPress={() => void searchOrders({ statuses, maxAmount, deliveryMethod })}>검색</Button>
    </section>
  )
}
