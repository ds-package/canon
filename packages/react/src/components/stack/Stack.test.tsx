import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'

import { Stack } from '../../index'

afterEach(cleanup)

test('lays out children in DOM order without giving the wrapper a role', () => {
  render(<Stack direction="horizontal" gap="025" align="center"><span>첫째</span><span>둘째</span></Stack>)

  const stack = screen.getByText('첫째').parentElement!
  expect(stack.tagName).toBe('DIV')
  expect(stack.hasAttribute('role')).toBe(false)
  expect(stack.getAttribute('data-direction')).toBe('horizontal')
  expect(stack.style.gap).toBe('var(--spacing-025)')
  expect(stack.style.alignItems).toBe('center')
  expect(stack.lastElementChild).toBe(screen.getByText('둘째'))
})
