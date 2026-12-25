import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test } from 'vitest'

import { Table } from '../../index'

afterEach(cleanup)

const columns = [{ id: 'title', label: '제목' }, { id: 'views', label: '조회 수', align: 'end' }] as const
const rows = [{ id: 'weekly', cells: ['12월 요약', 128] }]

test('uses a native table with scoped headers inside a keyboard-focusable named scroll region', async () => {
  const user = userEvent.setup()
  render(<Table caption="주간 보고서" columns={columns} rows={rows} />)
  const region = screen.getByRole('region', { name: '주간 보고서' })
  const table = within(region).getByRole<HTMLTableElement>('table', { name: '주간 보고서' })
  expect(table.tagName).toBe('TABLE')
  expect(table.caption?.textContent).toBe('주간 보고서')
  expect(within(table).getByRole('columnheader', { name: '제목' }).getAttribute('scope')).toBe('col')
  expect(within(table).getByRole('columnheader', { name: '조회 수' }).getAttribute('data-align')).toBe('end')
  expect(within(table).getByRole('cell', { name: '128' }).getAttribute('data-align')).toBe('end')
  await user.tab()
  expect(document.activeElement).toBe(region)
})

test.each([
  [{ caption: ' ' }, 'Table requires a non-empty caption'],
  [{ columns: [] }, 'Table requires labeled columns with start or end alignment'],
  [{ rows: [{ id: 'short', cells: ['요약'] }] }, 'Table requires one cell per column in each row'],
] as const)('rejects invalid props %j', (props, message) => {
  expect(() => render(<Table {...{ caption: '주간 보고서', columns, rows, ...props }} />)).toThrow(message)
})

test('renders a designated body column as a row header', () => {
  render(<Table caption="주간 보고서" columns={[{ ...columns[0], rowHeader: true }, columns[1]]} rows={rows} />)
  const rowHeader = screen.getByRole('rowheader', { name: '12월 요약' })
  expect(rowHeader.getAttribute('scope')).toBe('row')
  expect(screen.getByRole('columnheader', { name: '제목' }).getAttribute('scope')).toBe('col')
  expect(screen.getByRole('cell', { name: '128' })).toBeTruthy()
})
