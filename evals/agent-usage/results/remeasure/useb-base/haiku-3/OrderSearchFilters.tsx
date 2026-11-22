import { useState } from 'react'
import { Button, Checkbox, NumberField, RadioGroup, RadioOption } from '@canon/react'

const STATUSES = [
  { id: 'paid', label: '결제 완료' },
  { id: 'shipping', label: '배송 중' },
  { id: 'delivered', label: '배송 완료' },
  { id: 'canceled', label: '취소' },
] as const

export function OrderSearchFilters() {
  // 고르지 않은 상태는 빈 배열이다.
  const [statuses, setStatuses] = useState<string[]>([])
  // 빈 값(null)은 금액 제한이 없다는 뜻이다.
  const [maxAmount, setMaxAmount] = useState<number | null>(null)
  // 고르지 않은 상태는 null이다.
  const [receiveMethod, setReceiveMethod] = useState<string | null>(null)

  function toggleStatus(id: string, checked: boolean) {
    setStatuses((prev) => (checked ? [...prev.filter((s) => s !== id), id] : prev.filter((s) => s !== id)))
  }

  return (
    <section>
      <h2>주문 내역 필터</h2>
      <fieldset>
        <legend>주문 상태</legend>
        {STATUSES.map((status) => (
          <Checkbox
            key={status.id}
            checked={statuses.includes(status.id)}
            onCheckedChange={(checked) => toggleStatus(status.id, checked)}
          >
            {status.label}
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
      <RadioGroup label="수령 방법" value={receiveMethod} onValueChange={setReceiveMethod}>
        <RadioOption value="parcel">택배</RadioOption>
        <RadioOption value="quick">퀵</RadioOption>
        <RadioOption value="pickup">방문 수령</RadioOption>
      </RadioGroup>
    </section>
  )
}
