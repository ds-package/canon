import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'

import { Text } from '../../index'

afterEach(cleanup)

test('renders a neutral span by default and a paragraph with the low text role on request', () => {
  render(<><Text>본문</Text><Text as="p" size={13} weight="semibold" color="low">보조 설명</Text></>)

  const body = screen.getByText('본문')
  expect(body.tagName).toBe('SPAN')
  expect(body.hasAttribute('role')).toBe(false)
  expect(body.getAttribute('data-color')).toBe('default')
  const paragraph = screen.getByRole('paragraph')
  expect(paragraph.textContent).toBe('보조 설명')
  expect(paragraph.getAttribute('data-color')).toBe('low')
  expect(paragraph.getAttribute('data-size')).toBe('13')
  expect(paragraph.getAttribute('data-weight')).toBe('semibold')
  expect(body.hasAttribute('data-weight')).toBe(false)
})
