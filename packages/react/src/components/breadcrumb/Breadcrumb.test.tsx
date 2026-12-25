import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, expect, it, test } from 'vitest'

import { Breadcrumb } from '../../index'

afterEach(cleanup)

test('renders a named navigation with an ordered path and one current page', () => {
  render(<Breadcrumb aria-label="현재 경로" items={[{ href: '/docs', label: '문서' }]} current="가이드" />)
  const nav = screen.getByRole('navigation', { name: '현재 경로' })
  const list = within(nav).getByRole('list')
  expect(list.tagName).toBe('OL')
  const [ancestor, current] = within(list).getAllByRole('listitem')
  expect(within(ancestor).getByRole('link', { name: '문서' }).getAttribute('href')).toBe('/docs')
  expect(within(ancestor).getByText('/').getAttribute('aria-hidden')).toBe('true')
  const currentLabel = within(current).getByText('가이드')
  expect(currentLabel.tagName).toBe('SPAN')
  expect(currentLabel.getAttribute('aria-current')).toBe('page')
  expect(current.hasAttribute('aria-current')).toBe(false)
  expect(within(current).queryByRole('link')).toBeNull()
})

test('allows a root page', () => {
  render(<Breadcrumb aria-label="현재 경로" items={[]} current="홈" />)
  expect(screen.getAllByRole('listitem')).toHaveLength(1)
})

it.each([
  [{ 'aria-label': '' }, 'Breadcrumb requires a non-empty aria-label'],
  [{ current: ' ' }, 'Breadcrumb requires a non-empty current page label'],
  [{ items: [{ href: '', label: '문서' }] }, 'Breadcrumb requires items with non-empty href and label'],
])('rejects invalid props %j', (props, message) => {
  expect(() => render(<Breadcrumb {...{ 'aria-label': '현재 경로', items: [], current: '홈', ...props }} />))
    .toThrow(message)
})
