import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'

import { Heading, type HeadingProps } from '../../index'

afterEach(cleanup)

test.each([1, 2, 3, 4, 5, 6] as const)('keeps native heading level %i when visual size changes', (level) => {
  const { rerender } = render(<Heading level={level} size={36}>제목</Heading>)
  const heading = screen.getByRole('heading', { name: '제목', level })
  expect(heading.tagName).toBe(`H${level}`)
  expect(heading.getAttribute('data-size')).toBe('36')

  rerender(<Heading level={level} size={20}>제목</Heading>)
  expect(screen.getByRole('heading', { name: '제목', level })).toBe(heading)
  expect(heading.getAttribute('data-size')).toBe('20')
})

test.each([undefined, 0, 7, 2.5, '2', NaN])('rejects invalid heading level %s at render time', (level) => {
  expect(() => render(<Heading level={level as HeadingProps['level']} size={24}>제목</Heading>))
    .toThrow('Heading requires a level from 1 to 6')
})

test.each([undefined, 13, 22, '24'])('rejects invalid heading size %s at render time', (size) => {
  expect(() => render(<Heading level={2} size={size as HeadingProps['size']}>제목</Heading>))
    .toThrow('Heading requires a size of 20, 24, 30, or 36')
})

test('labels a region through the native heading id', () => {
  render(
    <section aria-labelledby="recent-reports">
      <Heading id="recent-reports" level={2} size={30}>최근 보고서</Heading>
    </section>,
  )

  const region = screen.getByRole('region', { name: '최근 보고서' })
  const heading = screen.getByRole('heading', { name: '최근 보고서', level: 2 })
  expect(region.contains(heading)).toBe(true)
})
