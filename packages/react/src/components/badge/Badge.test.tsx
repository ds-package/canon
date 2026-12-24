import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'

import { Badge } from '../../index'

afterEach(cleanup)

test('keeps status text visible and gives a number-only badge a name without making it interactive', () => {
  render(<><Badge tone="positive">Complete</Badge><Badge aria-label="3 unread messages">3</Badge></>)

  expect(screen.getByText('Complete').getAttribute('data-tone')).toBe('positive')
  const count = screen.getByRole('img', { name: '3 unread messages' })
  expect(count.hasAttribute('tabindex')).toBe(false)
  expect(screen.getByText('3').getAttribute('aria-hidden')).toBe('true')
  expect(screen.queryByRole('button')).toBeNull()
})
