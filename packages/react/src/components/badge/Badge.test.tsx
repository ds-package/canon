import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'

import { Badge } from '../../index'

afterEach(cleanup)

test('shows its label with the neutral tone by default', () => {
  render(<Badge>수락 대기</Badge>)

  expect(screen.getByText('수락 대기').getAttribute('data-tone')).toBe('neutral')
})

test('carries the chosen status tone', () => {
  render(<Badge tone="negative">실패</Badge>)

  expect(screen.getByText('실패').getAttribute('data-tone')).toBe('negative')
})

test('is not interactive', () => {
  render(<Badge>초안</Badge>)

  expect(screen.queryByRole('button')).toBeNull()
})

test('rejects an empty label', () => {
  expect(() => render(<Badge>{' '}</Badge>)).toThrow('Badge requires a visible label')
})
