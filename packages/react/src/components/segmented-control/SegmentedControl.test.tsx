import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'

import { SegmentedControl } from '../../index'

afterEach(cleanup)

const items = [{ id: 'month', label: '달' }, { id: 'list', label: '목록' }]

test('names the group and marks the chosen item', () => {
  render(<SegmentedControl aria-label="보기" items={items} value="list" onValueChange={() => {}} />)

  expect(screen.getByRole('radiogroup', { name: '보기' })).toBeTruthy()
  expect(screen.getByRole('radio', { name: '목록' }).getAttribute('aria-checked')).toBe('true')
  expect(screen.getByRole('radio', { name: '달' }).getAttribute('aria-checked')).toBe('false')
})

test('reports the pressed item without replacing product state', async () => {
  const user = userEvent.setup()
  const onValueChange = vi.fn()
  render(<SegmentedControl aria-label="보기" items={items} value="month" onValueChange={onValueChange} />)

  await user.click(screen.getByRole('radio', { name: '목록' }))

  expect(onValueChange).toHaveBeenCalledWith('list')
  expect(screen.getByRole('radio', { name: '달' }).getAttribute('aria-checked')).toBe('true')
})

test('keeps one item chosen when the chosen item is pressed again', async () => {
  const user = userEvent.setup()
  const onValueChange = vi.fn()
  render(<SegmentedControl aria-label="보기" items={items} value="month" onValueChange={onValueChange} />)

  await user.click(screen.getByRole('radio', { name: '달' }))

  expect(onValueChange).not.toHaveBeenCalled()
})

test('rejects a missing name, too few or repeated items, and an unknown value', () => {
  expect(() => render(<SegmentedControl aria-label="" items={items} value="month" onValueChange={() => {}} />)).toThrow('SegmentedControl requires an aria-label')
  expect(() => render(<SegmentedControl aria-label="보기" items={items.slice(0, 1)} value="month" onValueChange={() => {}} />)).toThrow('two or more items with unique ids')
  expect(() => render(<SegmentedControl aria-label="보기" items={[items[0], items[0]]} value="month" onValueChange={() => {}} />)).toThrow('two or more items with unique ids')
  expect(() => render(<SegmentedControl aria-label="보기" items={items} value="week" onValueChange={() => {}} />)).toThrow('value must be the id of one of its items')
})
