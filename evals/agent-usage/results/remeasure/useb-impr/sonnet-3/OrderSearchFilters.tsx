import { useState } from 'react'
import { Button, NumberField, RadioGroup, RadioOption } from '@canon/react'

export function OrderSearchFilters() {
  // 라디오 그룹은 사용자가 선택을 해제할 수 없으므로 해제는 별도 버튼이 null로 되돌린다.
  const [status, setStatus] = useState<string | null>(null)
  const [maxAmount, setMaxAmount] = useState<number | null>(null)
  const [pickup, setPickup] = useState<string | null>(null)

  return (
    <section>
      <h2>주문 내역 필터</h2>
      <RadioGroup label="주문 상태" value={status} onValueChange={setStatus}>
        <RadioOption value="paid">결제 완료</RadioOption>
        <RadioOption value="shipping">배송 중</RadioOption>
        <RadioOption value="delivered">배송 완료</RadioOption>
        <RadioOption value="canceled">취소</RadioOption>
      </RadioGroup>
      <Button variant="quiet" size="sm" disabled={status === null} onPress={() => setStatus(null)}>
        상태 해제
      </Button>
      <NumberField
        label="최대 결제 금액"
        description="비워 두면 금액 제한 없이 봅니다."
        minValue={0}
        formatOptions={{ style: 'currency', currency: 'KRW' }}
        value={maxAmount}
        onValueChange={setMaxAmount}
      />
      <RadioGroup label="수령 방법" value={pickup} onValueChange={setPickup}>
        <RadioOption value="parcel">택배</RadioOption>
        <RadioOption value="quick">퀵</RadioOption>
        <RadioOption value="visit">방문 수령</RadioOption>
      </RadioGroup>
    </section>
  )
}
