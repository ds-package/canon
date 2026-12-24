import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, test } from 'vitest'

import { Accordion, AccordionItem, Link } from '../../index'

afterEach(cleanup)

test('connects headings, buttons and panels and skips collapsed content in the tab order', async () => {
  const user = userEvent.setup()
  render(
    <Accordion defaultValue="summary">
      <AccordionItem id="summary" title="요약" level={3}><Link href="/report">보고서</Link></AccordionItem>
      <AccordionItem id="history" title="기록" level={3}><Link href="/history">이전 기록</Link></AccordionItem>
    </Accordion>
  )

  const summary = within(screen.getByRole('heading', { level: 3, name: '요약' })).getByRole('button')
  const history = screen.getByRole('button', { name: '기록' })
  const historyPanel = document.getElementById(history.getAttribute('aria-controls')!)
  expect(screen.getByRole('group', { name: '요약' }).id).toBe(summary.getAttribute('aria-controls'))
  expect(historyPanel?.getAttribute('aria-labelledby')).toBe(history.id)
  expect(summary.getAttribute('aria-expanded')).toBe('true')
  expect(history.getAttribute('aria-expanded')).toBe('false')
  expect(historyPanel?.getAttribute('hidden')).toBe('until-found')
  expect(historyPanel?.querySelector('[inert]')).not.toBeNull()
  expect(screen.queryByRole('link', { name: '이전 기록' })).toBeNull()

  await user.tab()
  expect(document.activeElement).toBe(summary)
  await user.tab()
  expect(document.activeElement).toBe(screen.getByRole('link', { name: '보고서' }))
  await user.tab()
  expect(document.activeElement).toBe(history)
  await user.keyboard('{Enter}')
  expect(summary.getAttribute('aria-expanded')).toBe('false')
  expect(history.getAttribute('aria-expanded')).toBe('true')
  expect(screen.queryByRole('link', { name: '보고서' })).toBeNull()
  await user.keyboard(' ')
  expect(history.getAttribute('aria-expanded')).toBe('false')
  expect(historyPanel?.querySelector('[inert]')).not.toBeNull()
  expect(screen.queryByRole('link', { name: '이전 기록' })).toBeNull()
})

it.each([
  [<Accordion defaultValue=" ">답변</Accordion>, 'Accordion requires defaultValue to be a non-empty id without whitespace'],
  [<AccordionItem id="invalid id" title="질문" level={3}>답변</AccordionItem>, 'AccordionItem requires a non-empty id without whitespace'],
  [<AccordionItem id="faq" title=" " level={3}>답변</AccordionItem>, 'AccordionItem requires a visible title'],
  [<AccordionItem id="faq" title="질문" level={0 as 1}>답변</AccordionItem>, 'AccordionItem requires a level from 1 to 6'],
] as const)('rejects invalid props %#', (element, message) => {
  expect(() => render(element)).toThrow(message)
})
