import { cleanup, render } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'

import { Skeleton, type SkeletonProps } from '../../index'

afterEach(cleanup)

test.each(['text', 'rectangle', 'circle'] as const)('marks the %s placeholder as decorative', (shape) => {
  const { container } = render(<Skeleton shape={shape} />)
  expect(container.firstElementChild?.getAttribute('data-shape')).toBe(shape)
  expect(container.firstElementChild?.getAttribute('aria-hidden')).toBe('true')
})

test('rejects unsupported shapes', () => {
  expect(() => render(<Skeleton shape={'square' as SkeletonProps['shape']} />))
    .toThrow('Skeleton requires a text, rectangle, or circle shape')
})
