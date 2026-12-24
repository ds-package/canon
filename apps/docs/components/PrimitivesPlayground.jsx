'use client'

import { useEffect, useState } from 'react'
import { Heading, Stack, Text } from '@canon/react'

import { bodySizes, headingLevels, headingSizes, stackGaps } from '../lib/primitives-playground.mjs'

function PrimitivesPlayground({ children }) {
  const [dark, setDark] = useState(false)

  useEffect(() => {
    const root = document.documentElement
    const previousTheme = root.getAttribute('data-theme')
    root.setAttribute('data-theme', dark ? 'dark' : 'light')
    return () => {
      if (previousTheme === null) root.removeAttribute('data-theme')
      else root.setAttribute('data-theme', previousTheme)
    }
  }, [dark])

  return (
    <section className="playground" aria-label="Playground">
      <div className="playground-preview">
        <div className="playground-preview-toolbar">
          <label><input type="checkbox" checked={dark} onChange={(event) => setDark(event.target.checked)} /> 다크 모드</label>
        </div>
        <div className="playground-preview-stage playground-primitives-stage">{children}</div>
      </div>
    </section>
  )
}

export function TextPlayground() {
  return (
    <PrimitivesPlayground>
      <Stack gap="200">
        {bodySizes.map((size) => (
          <Stack key={size} gap="025">
            <Text as="p" size={size}>{size} · 본문</Text>
            <Text as="p" size={size} strong>{size} Strong · 강조하는 본문</Text>
            <Text as="p" size={size} color="low">{size} Low · 보조 설명</Text>
          </Stack>
        ))}
      </Stack>
    </PrimitivesPlayground>
  )
}

export function HeadingPlayground() {
  const [level, setLevel] = useState(3)
  return (
    <PrimitivesPlayground>
      <Stack gap="100" align="start">
        <label>
          제목 레벨{' '}
          <select value={level} onChange={(event) => setLevel(Number(event.target.value))}>
            {headingLevels.map((value) => <option key={value} value={value}>h{value}</option>)}
          </select>
        </label>
        {headingSizes.map((size) => <Heading key={size} level={level} size={size}>{size} · 최근 보고서</Heading>)}
      </Stack>
    </PrimitivesPlayground>
  )
}

export function StackPlayground() {
  const [direction, setDirection] = useState('vertical')
  const [align, setAlign] = useState('stretch')
  return (
    <PrimitivesPlayground>
      <div className="playground-primitives-grid">
        {stackGaps.map((gap) => (
          <Stack key={gap} direction="horizontal" gap="100" align="center">
            <Text size={13}>{gap}</Text>
            <Stack direction="horizontal" gap={gap}>
              <span className="playground-stack-item">A</span>
              <span className="playground-stack-item">B</span>
            </Stack>
          </Stack>
        ))}
      </div>
      <Stack gap="100" align="start">
        <label>
          방향{' '}
          <select value={direction} onChange={(event) => setDirection(event.target.value)}>
            <option value="vertical">vertical</option>
            <option value="horizontal">horizontal</option>
          </select>
        </label>
        <label>
          정렬{' '}
          <select value={align} onChange={(event) => setAlign(event.target.value)}>
            {['start', 'center', 'end', 'stretch'].map((value) => <option key={value}>{value}</option>)}
          </select>
        </label>
        <Stack direction={direction} align={align} gap="100">
          <span className="playground-stack-item">요약</span>
          <span className="playground-stack-item">상세 내용</span>
        </Stack>
      </Stack>
    </PrimitivesPlayground>
  )
}

export { PrimitivesPlayground }
