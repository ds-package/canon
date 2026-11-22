import { useState } from 'react'
import { Button, Checkbox, NumberField, RadioGroup, RadioOption } from '@canon/react'

// 서버 호출은 아직 stub이다.
async function searchOrders(filters: { statuses: string[]; maxAmount: number | null; delivery: string | null }) {}

const statusOptions = [
  { id: 'paid', label: '결제 완료' },
  { id: 'shipping', label: '배송 중' },
  { id: 'delivered', label: '배송 완료' },
  { id: 'canceled', label: '취소' },
]

export function OrderSearchFilters() {
  const [statuses, setStatuses] = useState<string[]>([])
  const [maxAmount, setMaxAmount] = useState<number | null>(null)
  const [delivery, setDelivery] = useState<string | null>(null)

  function toggleStatus(id: string, selected: boolean) {
    setStatuses((current) => (selected ? [...current, id] : current.filter((s) => s !== id)))
  }

  return (
    <section>
      <h2>주문 내역 필터</h2>
      <fieldset>
        <legend>주문 상태</legend>
        {statusOptions.map((option) => (
          <Checkbox
            key={option.id}
            value={option.id}
            checked={statuses.includes(option.id)}
            onCheckedChange={(selected) => toggleStatus(option.id, selected)}
          >
            {option.label}
          </Checkbox>
        ))}
        <Button variant="quiet" onPress={() => setStatuses([])}>상태 해제</Button>
      </fieldset>
      <NumberField
        label="최대 결제 금액"
        description="비워 두면 금액 제한 없이 검색합니다."
        formatOptions={{ style: 'currency', currency: 'KRW' }}
        value={maxAmount}
        onValueChange={setMaxAmount}
      />
      <RadioGroup label="수령 방법" value={delivery} onValueChange={setDelivery}>
        <RadioOption value="parcel">택배</RadioOption>
        <RadioOption value="quick">퀵</RadioOption>
        <RadioOption value="visit">방문 수령</RadioOption>
      </RadioGroup>
      <Button onPress={() => void searchOrders({ statuses, maxAmount, delivery })}>검색</Button>
    </section>
  )
}
