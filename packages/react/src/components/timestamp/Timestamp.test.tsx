import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { Timestamp, type TimestampProps } from '../../index'

afterEach(cleanup)

const date = '2026-12-26T23:30:00Z'

test('기본 시간대는 UTC이며 datetime에는 같은 시각을 기록한다', () => {
  const { rerender } = render(<Timestamp date={new Date(date)} />)
  const time = screen.getByText('Dec 26, 2026')
  expect(time.tagName).toBe('TIME')
  expect(time.getAttribute('datetime')).toBe('2026-12-26T23:30:00.000Z')
  rerender(<Timestamp date={date} format="date-time" locale="en-GB" timeZone="Asia/Seoul" />)
  expect(screen.getByText('27 Dec 2026, 08:30')).toBe(time)
})

test('상대 시간은 지정한 기준 시각에서 계산한다', () => {
  const { rerender } = render(<Timestamp date={date} referenceTime="2026-12-27T01:30:00Z" format="relative" locale="en-US" />)
  expect(screen.getByText('2 hours ago').getAttribute('datetime')).toBe('2026-12-26T23:30:00.000Z')
  rerender(<Timestamp date={date} referenceTime={date} format="relative" locale="en-US" />)
  expect(screen.getByText('now')).toBeTruthy()
})

test.each([new Date(NaN), '2026-02-30', '2026-12-26T23:30:00', '12/26/2026'])('잘못된 날짜 %s를 거부한다', (invalid) => {
  expect(() => render(<Timestamp date={invalid} />)).toThrow('Timestamp requires a valid date')
})

test('잘못된 상대 시간 기준과 형식을 거부한다', () => {
  expect(() => render(<Timestamp date={date} format="relative" referenceTime="invalid" />))
    .toThrow('Timestamp requires a valid referenceTime')
  expect(() => render(<Timestamp {...{ date, format: 'elapsed' } as unknown as TimestampProps} />))
    .toThrow('Timestamp requires a date, date-time, or relative format')
})
