import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'

import { Month } from '../../index'

afterEach(cleanup)

const base = { month: '2026-03', today: '2026-03-04' }
const day = (name: RegExp) => screen.getByRole('button', { name })

test('lays out the days of the month in a grid that starts on Monday', () => {
  render(<Month {...base} onValueChange={() => {}} />)

  expect(screen.getByRole('grid', { name: '3월' })).toBeTruthy()
  expect(screen.getAllByRole('columnheader').map((header) => header.getAttribute('aria-label'))).toEqual(
    ['월요일', '화요일', '수요일', '목요일', '금요일', '토요일', '일요일'],
  )
  expect(screen.getAllByRole('button')).toHaveLength(31)
  expect(screen.getAllByRole('row')[1].children[6].getAttribute('data-day')).toBe('2026-03-01')
})

test('reads today and the marks of each day in its name', () => {
  render(<Month {...base} onValueChange={() => {}} mark={(date) => (date === '2026-03-04' ? { written: true, plans: 2 } : {})} />)

  expect(day(/^3월 4일/).getAttribute('aria-label')).toBe('3월 4일 수요일, 오늘, 기록 있음, 할 일 2개')
  expect(day(/^3월 5일/).getAttribute('aria-label')).toBe('3월 5일 목요일')
})

test('reports the pressed day and marks the chosen one', async () => {
  const user = userEvent.setup()
  const onValueChange = vi.fn()
  render(<Month {...base} value="2026-03-10" onValueChange={onValueChange} />)

  await user.click(day(/^3월 12일/))

  expect(onValueChange).toHaveBeenCalledWith('2026-03-12')
  expect(day(/^3월 10일/).closest('[role="gridcell"]')?.getAttribute('aria-selected')).toBe('true')
})

test('stops once for Tab and moves between days with the arrow keys', async () => {
  const user = userEvent.setup()
  render(<Month {...base} onValueChange={() => {}} />)

  await user.tab()
  expect(document.activeElement).toBe(day(/^3월 4일/))

  await user.keyboard('{ArrowRight}')
  expect(document.activeElement).toBe(day(/^3월 5일/))

  await user.keyboard('{ArrowDown}')
  expect(document.activeElement).toBe(day(/^3월 12일/))

  await user.tab()
  expect(document.activeElement).toBe(document.body)
})

test('does not let days before minValue be chosen', async () => {
  const user = userEvent.setup()
  const onValueChange = vi.fn()
  render(<Month {...base} minValue="2026-03-04" onValueChange={onValueChange} />)

  await user.click(day(/^3월 3일/))

  expect((day(/^3월 3일/) as HTMLButtonElement).disabled).toBe(true)
  expect(onValueChange).not.toHaveBeenCalled()
})

test('shows only the week of the given day, across a month boundary', () => {
  render(<Month {...base} week="2026-03-31" onValueChange={() => {}} under={(week) => <p>{week[0]}부터</p>} />)

  expect(screen.getAllByRole('button').map((button) => button.getAttribute('aria-label'))).toEqual([
    '3월 30일 월요일', '3월 31일 화요일', '4월 1일 수요일', '4월 2일 목요일', '4월 3일 금요일', '4월 4일 토요일', '4월 5일 일요일',
  ])
  expect(screen.getByText('2026-03-30부터')).toBeTruthy()
})

test('rejects dates in another format', () => {
  expect(() => render(<Month month="2026-3" today="2026-03-04" onValueChange={() => {}} />)).toThrow('Month requires month as YYYY-MM')
  expect(() => render(<Month month="2026-03" today="03/04" onValueChange={() => {}} />)).toThrow('Month requires dates as YYYY-MM-DD')
})
