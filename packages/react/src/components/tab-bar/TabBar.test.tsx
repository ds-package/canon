import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'

import { TabBar } from '../../index'

afterEach(cleanup)

const icon = <svg aria-hidden />
const items = [{ id: 'today', label: '오늘', icon }, { id: 'calendar', label: '달력', icon }]
const action = { label: '새 기록', icon, onPress: () => {} }

test('lists the tabs in a navigation landmark and marks the current page', () => {
  render(<TabBar items={items} value="calendar" onValueChange={() => {}} action={action} />)
  const nav = screen.getByRole('navigation', { name: '주요 화면' })

  expect(within(nav).getByRole('button', { name: '달력' }).getAttribute('aria-current')).toBe('page')
  expect(within(nav).getByRole('button', { name: '오늘' }).hasAttribute('aria-current')).toBe(false)
})

test('reports the pressed tab without replacing product state', async () => {
  const user = userEvent.setup()
  const onValueChange = vi.fn()
  render(<TabBar items={items} value="today" onValueChange={onValueChange} action={action} />)

  await user.click(screen.getByRole('button', { name: '달력' }))

  expect(onValueChange).toHaveBeenCalledWith('calendar')
  expect(screen.getByRole('button', { name: '오늘' }).getAttribute('aria-current')).toBe('page')
})

test('keeps the main action outside the navigation and runs it', async () => {
  const user = userEvent.setup()
  const onPress = vi.fn()
  render(<TabBar items={items} value="today" onValueChange={() => {}} action={{ ...action, onPress }} />)
  const button = screen.getByRole('button', { name: '새 기록' })

  await user.click(button)

  expect(onPress).toHaveBeenCalledTimes(1)
  expect(screen.getByRole('navigation').contains(button)).toBe(false)
})

test('rejects too few or repeated tabs and an unknown value', () => {
  expect(() => render(<TabBar items={items.slice(0, 1)} value="today" onValueChange={() => {}} action={action} />)).toThrow('two or more items with unique ids')
  expect(() => render(<TabBar items={[items[0], items[0]]} value="today" onValueChange={() => {}} action={action} />)).toThrow('two or more items with unique ids')
  expect(() => render(<TabBar items={items} value="settings" onValueChange={() => {}} action={action} />)).toThrow('value must be the id of one of its items')
})
