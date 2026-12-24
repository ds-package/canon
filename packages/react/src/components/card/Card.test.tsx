import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'

import { Card, type CardProps } from '../../index'

afterEach(cleanup)

test.each([undefined, 'default', 'tinted'] as const)('renders the %s surface without adding semantics or focus', (variant) => {
  render(<Card variant={variant}>보고서</Card>)

  const card = screen.getByText('보고서')
  expect(card.tagName).toBe('DIV')
  expect(card.getAttribute('data-variant')).toBe(variant ?? 'default')
  expect(card.hasAttribute('role')).toBe(false)
  expect(card.hasAttribute('tabindex')).toBe(false)
})

test('rejects an unsupported surface', () => {
  expect(() => render(<Card variant={'overlay' as CardProps['variant']}>보고서</Card>))
    .toThrow('Card requires a default or tinted variant')
})
