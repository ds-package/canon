import { useState } from 'react'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'

import { Pagination } from '../../index'

afterEach(cleanup)

test('labels navigation and changes pages without activating unavailable buttons', async () => {
  const user = userEvent.setup()
  const onPageChange = vi.fn()
  const props = {
    'aria-label': '검색 결과',
    pageCount: 3,
    onPageChange,
    previousLabel: '이전',
    nextLabel: '다음',
    getPageLabel: (page: number) => `${page}페이지`,
  }
  const { rerender } = render(<Pagination {...props} page={1} />)
  const nav = screen.getByRole('navigation', { name: '검색 결과' })
  expect(nav.tagName).toBe('NAV')
  expect(within(nav).getAllByRole('button')).toHaveLength(5)
  const previous = within(nav).getByRole<HTMLButtonElement>('button', { name: '이전' })
  const first = within(nav).getByRole('button', { name: '1페이지', current: 'page' })
  expect(previous.getAttribute('aria-disabled')).toBe('true')
  await user.click(previous)
  await user.click(first)
  expect(onPageChange).not.toHaveBeenCalled()

  await user.tab()
  expect(document.activeElement).toBe(within(nav).getByRole('button', { name: '2페이지' }))
  await user.keyboard('{Enter}')
  await user.click(within(nav).getByRole('button', { name: '다음' }))
  expect(onPageChange.mock.calls).toEqual([[2], [2]])

  rerender(<Pagination {...props} page={3} />)
  expect(within(nav).getByRole('button', { name: '다음' }).getAttribute('aria-disabled')).toBe('true')
  expect(within(nav).getByRole('button', { name: '3페이지', current: 'page' })).toBeTruthy()
})

test('keeps focus on both boundary controls after keyboard navigation', async () => {
  const user = userEvent.setup()
  const onPageChange = vi.fn()

  function Example() {
    const [page, setPage] = useState(2)
    return <Pagination aria-label="Reports" page={page} pageCount={3} onPageChange={(next) => {
      onPageChange(next)
      setPage(next)
    }} />
  }

  render(<Example />)
  const next = screen.getByRole<HTMLButtonElement>('button', { name: 'Next' })
  const previous = screen.getByRole<HTMLButtonElement>('button', { name: 'Previous' })

  next.focus()
  await user.keyboard('{Enter}{Enter}')
  expect(document.activeElement).toBe(next)
  expect(next.getAttribute('aria-disabled')).toBe('true')
  expect(next.disabled).toBe(false)

  previous.focus()
  await user.keyboard('{Enter}{Enter}{Enter}')
  expect(document.activeElement).toBe(previous)
  expect(previous.getAttribute('aria-disabled')).toBe('true')
  expect(previous.disabled).toBe(false)
  expect(onPageChange.mock.calls).toEqual([[3], [2], [1]])
})

test.each([
  [1, 1, '1'],
  [6, 3, '1 2 3 4 5 6'],
  [7, 4, '1 2 3 4 5 6 7'],
  [12, 1, '1 2 3 4 5 … 12'],
  [12, 2, '1 2 3 4 5 … 12'],
  [12, 6, '1 … 5 6 7 … 12'],
  [12, 7, '1 … 6 7 8 … 12'],
  [12, 12, '1 … 8 9 10 11 12'],
])('keeps predictable slots with %i pages at page %i', (pageCount, page, expected) => {
  render(<Pagination aria-label="Reports" page={page} pageCount={pageCount} onPageChange={() => {}} />)
  const slots = Array.from(screen.getByRole('navigation').children).slice(1, -1)
  expect(slots.map((slot) => slot.textContent).join(' ')).toBe(expected)
})

test('bounds long page lists and hides both omission marks from assistive technology', () => {
  render(<Pagination aria-label="Reports" page={5} pageCount={1000} onPageChange={() => {}} />)
  expect(screen.getAllByRole('button').map((button) => button.getAttribute('aria-label'))).toEqual([
    null, 'Page 1', 'Page 4', 'Page 5', 'Page 6', 'Page 1000', null,
  ])
  const omissions = screen.getAllByText('…')
  expect(omissions).toHaveLength(2)
  expect(omissions.every((mark) => mark.closest('[aria-hidden="true"]') !== null)).toBe(true)
})

test.each([
  [{ page: 0 }, 'Pagination requires integer pages with 1 <= page <= pageCount'],
  [{ page: 4 }, 'Pagination requires integer pages with 1 <= page <= pageCount'],
  [{ pageCount: 2.5 }, 'Pagination requires integer pages with 1 <= page <= pageCount'],
  [{ pageCount: 0 }, 'Pagination requires integer pages with 1 <= page <= pageCount'],
  [{ nextLabel: ' ' }, 'Pagination requires non-empty navigation, previous, and next labels'],
  [{ getPageLabel: () => '' }, 'Pagination requires getPageLabel to return a non-empty label'],
] as const)('rejects invalid props %j', (props, message) => {
  expect(() => render(<Pagination {...{ 'aria-label': 'Reports', page: 1, pageCount: 3, onPageChange: () => {}, ...props }} />))
    .toThrow(message)
})
