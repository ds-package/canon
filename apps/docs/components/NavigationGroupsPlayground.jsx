'use client'

import { useMemo, useState } from 'react'
import { Button, ButtonGroup, Divider, IconButton, Menu, MenuItem, Outline, OverflowList, Stack, Text, ToggleButton, Toolbar } from '@canon/react'

import { PrimitivesPlayground } from './PrimitivesPlayground.jsx'

export function ToolbarPlayground() {
  return (
    <PrimitivesPlayground>
      <Stack gap="300">
        <Stack gap="100">
          <Text weight="semibold">가로</Text>
          <Toolbar aria-label="편집 도구">
            <ButtonGroup aria-label="클립보드">
              <Button size="sm">복사</Button>
              <Button size="sm" disabled>잘라내기</Button>
              <Button size="sm">붙여넣기</Button>
            </ButtonGroup>
            <Divider orientation="vertical" aria-hidden />
            <ToggleButton size="sm" defaultChecked>안내선</ToggleButton>
          </Toolbar>
        </Stack>
        <Stack gap="100">
          <Text weight="semibold">세로</Text>
          <Toolbar aria-label="보기 도구" orientation="vertical">
            <IconButton size="sm" aria-label="확대" icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14" /></svg>} />
            <Divider aria-hidden />
            <Button size="sm" disabled>축소</Button>
            <ToggleButton size="sm">격자</ToggleButton>
          </Toolbar>
        </Stack>
      </Stack>
    </PrimitivesPlayground>
  )
}


const outlineItems = [
  {
    href: '#outline-preview-intro',
    label: '소개',
    items: [{
      href: '#outline-preview-setup',
      label: '설치',
      items: [{ href: '#outline-preview-options', label: '설치 옵션' }],
    }],
  },
  { href: '#outline-preview-examples', label: '사용 예제' },
]

export function OutlinePlayground() {
  const [current, setCurrent] = useState('#outline-preview-setup')
  return (
    <PrimitivesPlayground>
      <Stack gap="300">
        <div onClick={(event) => {
          const link = event.target.closest('a')
          if (link) setCurrent(link.hash)
        }}>
          <Outline aria-label="이 페이지의 목차" current={current} items={outlineItems} />
        </div>
        <div className="playground-outline-headings">
          <h3 id="outline-preview-intro">소개</h3>
          <h4 id="outline-preview-setup">설치</h4>
          <h5 id="outline-preview-options">설치 옵션</h5>
          <h3 id="outline-preview-examples">사용 예제</h3>
        </div>
      </Stack>
    </PrimitivesPlayground>
  )
}

const reports = ['개요', '상세 보고서', '월간 추이', '비교 보고서', '변경 내역']
const reportsById = new Map(reports.map((label, index) => [String(index), label]))
const reportItems = Array.from(reportsById, ([id, label]) => ({ id, children: <Text>{label}</Text> }))

export function OverflowListPlayground() {
  const [width, setWidth] = useState('wide')
  const [report, setReport] = useState('개요')
  const reportActions = useMemo(() => Array.from(reportsById, ([id, label]) => ({
    id,
    children: <Button size="sm" onPress={() => setReport(label)}>{label}</Button>,
  })), [])
  return (
    <PrimitivesPlayground>
      <Stack gap="200">
        <label>
          목록 너비{' '}
          <select value={width} onChange={(event) => setWidth(event.target.value)}>
            <option value="wide">넓게</option>
            <option value="medium">중간</option>
            <option value="narrow">좁게</option>
          </select>
        </label>
        <div className="playground-overflow-width" data-width={width}>
          <Stack gap="200">
            <OverflowList items={reportItems} overflowLabel="숨긴 항목 {count}개" />
            <OverflowList
              items={reportActions}
              overflowLabel="숨긴 보고서 {count}개"
              renderOverflow={(hidden) => (
                <Menu trigger={<Button size="sm">더 보기</Button>}>
                  {hidden.map(({ id }) => <MenuItem key={id} id={id} onPress={() => setReport(reportsById.get(id))}>{reportsById.get(id)}</MenuItem>)}
                </Menu>
              )}
            />
          </Stack>
        </div>
        <Text>선택한 보고서 · {report}</Text>
      </Stack>
    </PrimitivesPlayground>
  )
}
