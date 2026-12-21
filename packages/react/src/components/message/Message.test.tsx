import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'

import { Message } from '../../index'

afterEach(cleanup)

test('renders each side of the conversation as a paragraph marked with its speaker', () => {
  render(
    <>
      <Message from="other">오늘 어땠어요?</Message>
      <Message from="me">일찍 퇴근했어요.</Message>
    </>,
  )

  const other = screen.getByText('오늘 어땠어요?')
  const mine = screen.getByText('일찍 퇴근했어요.')
  expect(other.tagName).toBe('P')
  expect(other.getAttribute('data-from')).toBe('other')
  expect(mine.getAttribute('data-from')).toBe('me')
})

test('rejects empty text', () => {
  expect(() => render(<Message from="me">{''}</Message>)).toThrow('Message requires text')
})
