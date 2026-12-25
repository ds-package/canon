'use client'

import { useRef, useState } from 'react'
import { ComboBox, SelectItem, Slider, Stack, Stepper, Tag, Text } from '@canon/react'

import { orderSteps, tagTones } from '../lib/selection-steps-playground.mjs'
import { PrimitivesPlayground } from './PrimitivesPlayground.jsx'

export function TagPlayground() {
  const [showTag, setShowTag] = useState(true)
  const restoreButton = useRef(null)

  return (
    <PrimitivesPlayground>
      <Stack gap="200" align="start">
        {['subtle', 'outline'].map((variant) => (
          <Stack key={variant} gap="100">
            <Text size={13}>{variant}</Text>
            <div className="playground-tag-stage">
              {tagTones.map(([tone, label]) => <Tag key={tone} variant={variant} tone={tone}>{label}</Tag>)}
            </div>
          </Stack>
        ))}
        {showTag && (
          <Tag onDismiss={() => {
            setShowTag(false)
            restoreButton.current?.focus()
          }} dismissLabel="디자인 필터 지우기">디자인</Tag>
        )}
        <button ref={restoreButton} type="button" onClick={() => setShowTag(true)}>필터 복원</button>
      </Stack>
    </PrimitivesPlayground>
  )
}

export function SliderPlayground() {
  const [volume, setVolume] = useState(40)

  return (
    <PrimitivesPlayground>
      <Stack gap="200">
        <Slider label="음량" value={volume} step={5} onValueChange={setVolume} />
        <Slider label="잠긴 음량" defaultValue={70} disabled />
        <Slider label="알림 음량" defaultValue={10} invalid errorMessage="알림 음량을 20% 이상으로 올리세요." />
      </Stack>
    </PrimitivesPlayground>
  )
}

function cityOptions() {
  return [
    <SelectItem key="seoul" id="seoul">서울</SelectItem>,
    <SelectItem key="busan" id="busan">부산</SelectItem>,
    <SelectItem key="incheon" id="incheon" disabled>인천</SelectItem>,
  ]
}

export function ComboBoxPlayground() {
  return (
    <PrimitivesPlayground>
      <Stack gap="200">
        <ComboBox emptyMessage="검색 결과가 없습니다." label="출발 도시" placeholder="도시 검색" description="도시 이름을 입력해 목록을 좁힙니다.">{cityOptions()}</ComboBox>
        <ComboBox emptyMessage="검색 결과가 없습니다." label="도착 도시" defaultValue="busan" disabled>{cityOptions()}</ComboBox>
        <ComboBox emptyMessage="검색 결과가 없습니다." label="경유 도시" invalid required errorMessage="경유 도시를 선택하세요.">{cityOptions()}</ComboBox>
      </Stack>
    </PrimitivesPlayground>
  )
}

export function StepperPlayground() {
  return (
    <PrimitivesPlayground>
      <Stack gap="200">
        <Stepper completeLabel="완료" label="주문 시작" items={orderSteps} current={orderSteps[0]} />
        <Stepper completeLabel="완료" label="배송 정보 입력 중" items={orderSteps} current={orderSteps[1]} />
        <Stepper completeLabel="완료" label="결제 진행 중" items={orderSteps} current={orderSteps[2]} />
      </Stack>
    </PrimitivesPlayground>
  )
}
