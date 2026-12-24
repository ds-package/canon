import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'

import { Heading } from '../../index'

afterEach(cleanup)

test.each([1, 2, 3, 4, 5, 6] as const)('keeps native heading level %i when visual size changes', (level) => {
  const { rerender } = render(<Heading level={level} size={36}>제목</Heading>)
  const heading = screen.getByRole('heading', { name: '제목', level })
  expect(heading.tagName).toBe(`H${level}`)
  expect(heading.style.fontSize).toBe('var(--typography-heading-36-font-size)')

  rerender(<Heading level={level} size={20}>제목</Heading>)
  expect(screen.getByRole('heading', { name: '제목', level })).toBe(heading)
  expect(heading.style.fontSize).toBe('var(--typography-heading-20-font-size)')
})
