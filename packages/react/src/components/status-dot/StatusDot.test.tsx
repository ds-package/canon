import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'

import { StatusDot, type StatusDotProps } from '../../index'

afterEach(cleanup)

test('renders a named, non-interactive dot', () => {
  render(<StatusDot aria-label="대기 중" />)
  const dot = screen.getByRole('img', { name: '대기 중' })
  expect(dot.getAttribute('data-tone')).toBe('neutral')
  expect(dot.hasAttribute('tabindex')).toBe(false)
})

test('hides a decorative dot and leaves its status text readable', () => {
  render(<p><StatusDot tone="positive" aria-hidden /> 연결됨</p>)
  expect(screen.queryByRole('img')).toBeNull()
  const paragraph = screen.getByRole('paragraph')
  expect(paragraph.firstElementChild?.getAttribute('aria-hidden')).toBe('true')
  expect(paragraph.firstElementChild?.getAttribute('data-tone')).toBe('positive')
  expect(paragraph.textContent?.trim()).toBe('연결됨')
})

test.each([{}, { 'aria-label': ' ' }, { 'aria-hidden': false }, { 'aria-hidden': true, 'aria-label': '대기 중' }])(
  'rejects a missing or contradictory accessibility mode %j',
  (props) => {
    expect(() => render(<StatusDot {...props as StatusDotProps} />))
      .toThrow('StatusDot requires a non-empty aria-label or aria-hidden=true, but not both')
  },
)

test('rejects a tone outside the status tokens', () => {
  expect(() => render(<StatusDot aria-label="대기 중" tone={'warning' as StatusDotProps['tone']} />))
    .toThrow('StatusDot requires a neutral, informative, positive, notice, or negative tone')
})
