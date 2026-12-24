import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'

import { Divider, type DividerProps } from '../../index'

afterEach(cleanup)

test.each([undefined, 'horizontal', 'vertical'] as const)('exposes the %s separator orientation', (orientation) => {
  render(<Divider orientation={orientation} />)

  const separator = screen.getByRole('separator')
  expect(separator.getAttribute('aria-orientation')).toBe(orientation ?? 'horizontal')
  expect(separator.getAttribute('data-orientation')).toBe(orientation ?? 'horizontal')
})

test('hides decorative lines from assistive technology', () => {
  const { container } = render(<Divider orientation="vertical" aria-hidden />)

  expect(screen.queryByRole('separator', { hidden: true })).toBeNull()
  expect(container.firstElementChild?.getAttribute('aria-hidden')).toBe('true')
  expect(container.firstElementChild?.getAttribute('data-orientation')).toBe('vertical')
})

test('rejects an unsupported orientation', () => {
  expect(() => render(<Divider orientation={'diagonal' as DividerProps['orientation']} />))
    .toThrow('Divider requires a horizontal or vertical orientation')
})
