import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test } from 'vitest'

import { Link, type LinkProps } from '../../index'

afterEach(cleanup)

test('renders a named anchor and shows keyboard focus', async () => {
  const user = userEvent.setup()
  render(<Link href="/reports">보고서 보기</Link>)

  const link = screen.getByRole('link', { name: '보고서 보기' })
  expect(link.tagName).toBe('A')
  expect(link.getAttribute('href')).toBe('/reports')
  expect(link.hasAttribute('target')).toBe(false)
  expect(link.hasAttribute('rel')).toBe(false)
  await user.tab()
  expect(document.activeElement).toBe(link)
  expect(link.hasAttribute('data-focus-visible')).toBe(true)
})

test('isolates a new tab and includes a visually hidden notice in the accessible name', () => {
  render(<Link href="https://example.com" target="_blank" newWindowLabel="새 탭에서 열림">자료 보기</Link>)

  const link = screen.getByRole('link', { name: /^자료 보기\s*\(새 탭에서 열림\)$/ })
  expect(link.getAttribute('target')).toBe('_blank')
  expect(link.getAttribute('rel')).toBe('noopener noreferrer')
  expect(screen.getByText('(새 탭에서 열림)').classList.contains('canon-link-new-window-label')).toBe(true)
})

test.each([
  [{ href: ' ', children: '자료' }, 'Link requires a non-empty href'],
  [{ href: '/', children: ' ' }, 'Link requires non-empty text children'],
  [{ href: '/', children: '자료', target: '_parent' }, 'Link requires target to be _self or _blank'],
  [{ href: '/', children: '자료', target: '_blank' }, 'Link requires a non-empty newWindowLabel when target is _blank'],
  [{ href: '/', children: '자료', newWindowLabel: '새 탭' }, 'Link requires target _blank when newWindowLabel is set'],
] as const)('rejects invalid props %j', (props, message) => {
  expect(() => render(<Link {...props as LinkProps} />)).toThrow(message)
})
