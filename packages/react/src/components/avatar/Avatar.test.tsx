import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, it, test } from 'vitest'

import { Avatar, type AvatarProps } from '../../index'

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

it.each([
  ['(주)캐논', '주'],
  ['🇰🇷 Korea', 'K'],
  ['👨‍👩‍👧 가족', '가'],
  ['mina park', 'MP'],
  ['élan vital', 'ÉV'],
  ['김민아', '김'],
  ['🎉 42 canon', '4C'],
  ['🇰🇷 🎉', ''],
])('renders initials for %s and preserves the accessible name', (name, initials) => {
  render(<Avatar name={name} />)
  expect(screen.getByRole('img', { name }).textContent).toBe(initials)
})

it.each([
  [{ name: ' ' }, 'Avatar requires a non-empty name'],
  [{ name: 'Canon', src: ' ' }, 'Avatar requires a non-empty src when provided'],
  [{ name: 'Canon', size: 'xl' }, 'Avatar requires an sm, md, or lg size'],
] as const)('rejects invalid props %j', (props, message) => {
  expect(() => render(<Avatar {...props as AvatarProps} />)).toThrow(message)
})
