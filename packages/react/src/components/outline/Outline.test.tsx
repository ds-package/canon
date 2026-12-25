import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test } from 'vitest'
import { Outline, type OutlineItem } from '../../index'

afterEach(cleanup)

const items = [
  { href: '#intro', label: 'Intro', items: [
    { href: '#setup', label: 'Setup', items: [{ href: '#options', label: 'Options' }] },
  ] },
  { href: '#usage', label: 'Usage' },
] satisfies OutlineItem[]

test('renders a named navigation landmark with nested links in document order', async () => {
  const user = userEvent.setup()
  const view = render(<Outline aria-label="On this page" current="#setup" items={items} />)
  const nav = screen.getByRole('navigation', { name: 'On this page' })
  expect(nav.tagName).toBe('NAV')
  const [root, second, third] = within(nav).getAllByRole('list')
  expect(second.parentElement?.parentElement).toBe(root)
  expect(third.parentElement?.parentElement).toBe(second)
  const setup = within(second).getByRole('link', { name: 'Setup' })
  expect(setup.getAttribute('href')).toBe('#setup')
  expect(setup.getAttribute('aria-current')).toBe('location')
  for (const name of ['Intro', 'Setup', 'Options', 'Usage']) {
    await user.tab()
    expect(document.activeElement).toBe(within(nav).getByRole('link', { name }))
  }
  view.rerender(<Outline aria-label="On this page" current="#options" items={items} />)
  expect(setup.hasAttribute('aria-current')).toBe(false)
  expect(within(third).getByRole('link', { name: 'Options' }).getAttribute('aria-current')).toBe('location')
})

test('rejects unnamed navigation', () => {
  expect(() => render(<Outline aria-label=" " items={items} />)).toThrow('Outline requires a non-empty aria-label')
})

test('rejects repeated or invalid targets and empty labels', () => {
  for (const invalid of [[items[0], items[0]], [{ href: '#', label: 'Intro' }], [{ href: '/intro' as '#intro', label: 'Intro' }], [{ href: '#intro', label: ' ' }]] as const) {
    expect(() => render(<Outline aria-label="Contents" items={invalid} />))
      .toThrow('Outline requires unique fragment hrefs and non-empty item labels')
  }
})

test('rejects four levels', () => {
  expect(() => render(<Outline aria-label="Contents" items={[{ href: '#top', label: 'Top', items }]} />))
    .toThrow('Outline supports at most three levels')
})

test('leaves all links unmarked when the current target is absent', () => {
  render(<Outline aria-label="Contents" current="#missing" items={items} />)
  expect(screen.getAllByRole('link').every((link) => !link.hasAttribute('aria-current'))).toBe(true)
})
