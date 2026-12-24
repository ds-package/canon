import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'

import { Avatar } from '../../index'

afterEach(cleanup)

test('keeps the accessible name through image failure and retries a changed source', () => {
  const { rerender } = render(<Avatar name="Mina Park" src="/first.png" />)
  const avatar = screen.getByRole('img', { name: 'Mina Park' })
  fireEvent.error(within(avatar).getByAltText(''))
  expect(screen.getByRole('img', { name: 'Mina Park' })).toBe(avatar)
  expect(within(avatar).getByText('MP').closest('[aria-hidden="true"]')).not.toBeNull()

  rerender(<Avatar name="Mina Park" src="/next.png" size="lg" />)
  expect(within(avatar).getByAltText('').getAttribute('src')).toBe('/next.png')
  expect(avatar.getAttribute('data-size')).toBe('lg')
})

test('hides a decorative Avatar and derives initials without a source', () => {
  render(<Avatar name="김 민아" aria-hidden />)
  expect(screen.queryByRole('img')).toBeNull()
  expect(screen.getByText('김민')).toBeTruthy()
})

test('requires a name', () => {
  expect(() => render(<Avatar name=" " />)).toThrow('Avatar requires a non-empty name')
})
