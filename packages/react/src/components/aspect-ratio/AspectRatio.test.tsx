import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'

import { AspectRatio, type AspectRatioProps } from '../../index'

afterEach(cleanup)

test('AspectRatio preserves the child name and role without adding a wrapper role', () => {
  const { container } = render(<AspectRatio ratio="3/4"><img src="/cover.jpg" alt="보고서 표지" /></AspectRatio>)
  expect(screen.getByRole('img', { name: '보고서 표지' }).tagName).toBe('IMG')
  expect(container.firstElementChild?.getAttribute('data-ratio')).toBe('3/4')
  expect(container.querySelector('[role]')).toBeNull()
})

test('AspectRatio rejects unsupported ratios', () => {
  expect(() => render(<AspectRatio ratio={'2/1' as AspectRatioProps['ratio']}>미리보기</AspectRatio>))
    .toThrow('AspectRatio requires a ratio of 1/1, 4/3, 3/2, 16/9, or 3/4')
})

test('AspectRatio places the image directly in the media fill container', () => {
  const { container } = render(
    <AspectRatio ratio="16/9"><img src="/wide.jpg" alt="가로 표지" width={800} height={600} /></AspectRatio>,
  )
  const image = screen.getByRole('img', { name: '가로 표지' })
  const box = container.firstElementChild
  expect(box?.getAttribute('data-ratio')).toBe('16/9')
  expect(box?.firstElementChild?.className).toBe('canon-aspect-ratio-content')
  expect(box?.firstElementChild?.firstElementChild).toBe(image)
  expect(image.getAttribute('width')).toBe('800')
  expect(image.getAttribute('height')).toBe('600')
})
