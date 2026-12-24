import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'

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
  expect(current.getAttribute('aria-current')).toBe('page')
  expect(current.textContent).toBe('가이드')
  expect(within(current).queryByRole('link')).toBeNull()
})

test('allows a root page and requires a navigation name', () => {
  const { rerender } = render(<Breadcrumb aria-label="현재 경로" items={[]} current="홈" />)
  expect(screen.getAllByRole('listitem')).toHaveLength(1)
  expect(() => rerender(<Breadcrumb aria-label="" items={[]} current="홈" />))
    .toThrow('Breadcrumb requires a non-empty aria-label')
})
