import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'

import { Blockquote } from '../../index'

afterEach(cleanup)

test('groups the native quote and its visible attribution in reading order', () => {
  render(<Blockquote source="제품 인터뷰"><p>한눈에 진행 상태를 알고 싶어요.</p></Blockquote>)
  const figure = screen.getByRole('figure')
  const quote = within(figure).getByRole('blockquote')
  expect(quote.textContent).toBe('한눈에 진행 상태를 알고 싶어요.')
  expect(quote.nextElementSibling?.tagName).toBe('FIGCAPTION')
  expect(quote.nextElementSibling?.textContent).toBe('제품 인터뷰')
})

test('renders an unattributed quote without a figure or caption', () => {
  render(<Blockquote><p>진행 상태를 알려 주세요.</p></Blockquote>)
  const quote = screen.getByRole('blockquote')
  expect(screen.queryByRole('figure')).toBeNull()
  expect(quote.classList.contains('canon-blockquote')).toBe(true)
  expect(quote.nextElementSibling).toBeNull()
})

test('rejects a blank source at render time', () => {
  expect(() => render(<Blockquote source=" ">인용문</Blockquote>))
    .toThrow('Blockquote requires a non-empty source when provided')
})
