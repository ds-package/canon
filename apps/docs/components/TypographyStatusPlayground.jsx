import { Blockquote, Code, Kbd, Stack, StatusDot, Text } from '@canon/react'

import { statusDotExamples } from '../lib/typography-status-playground.mjs'
import { PrimitivesPlayground } from './PrimitivesPlayground.jsx'

export function BlockquotePlayground() {
  return (
    <PrimitivesPlayground>
      <Stack gap="200">
        <Blockquote source="제품 인터뷰"><p>한눈에 진행 상태를 알고 싶어요.</p></Blockquote>
        <Blockquote><p>변경 사항을 저장한 뒤 다음 단계로 넘어가세요.</p></Blockquote>
      </Stack>
    </PrimitivesPlayground>
  )
}

export function CodePlayground() {
  return (
    <PrimitivesPlayground>
      <Text as="p"><Code>pnpm check</Code>를 실행하세요.</Text>
    </PrimitivesPlayground>
  )
}

export function KbdPlayground() {
  return (
    <PrimitivesPlayground>
      <Stack gap="100">
        <Text as="p"><Kbd>Esc</Kbd>를 눌러 닫으세요.</Text>
        <Text as="p"><Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>를 눌러 검색하세요.</Text>
      </Stack>
    </PrimitivesPlayground>
  )
}

export function StatusDotPlayground() {
  return (
    <PrimitivesPlayground>
      <div className="playground-status-dot-stage">
        {statusDotExamples.map(([tone, label]) => (
          <Text key={tone} as="p"><StatusDot tone={tone} aria-hidden /> {label}</Text>
        ))}
        <Text as="p">연결이 정상일 때는 <StatusDot tone="positive" aria-label="연결됨" /> 표시가 나타납니다.</Text>
      </div>
    </PrimitivesPlayground>
  )
}
