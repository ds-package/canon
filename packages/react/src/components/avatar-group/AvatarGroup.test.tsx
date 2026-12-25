import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { Avatar, AvatarGroup } from '../../index'

afterEach(cleanup)

test('names the group and renders a localized overflow description', () => {
  render(
    <AvatarGroup aria-label="참여자" maxVisible={1} overflowLabel="외 {count}명">
      <Avatar name="김 민아" />
      <Avatar name="박 지원" />
      <Avatar name="이 서윤" />
    </AvatarGroup>,
  )
  const group = within(screen.getByRole('group', { name: '참여자' }))
  expect(group.getByRole('img', { name: '김 민아' })).toBeTruthy()
  expect(group.getAllByRole('img')).toHaveLength(1)
  expect(group.getByText('+2').getAttribute('aria-hidden')).toBe('true')
  expect(group.getByText('외 2명').getAttribute('aria-hidden')).toBeNull()
})

test('rejects an invalid display limit or missing count placeholder', () => {
  expect(() => render(<AvatarGroup aria-label="참여자" maxVisible={0} overflowLabel="외 {count}명"><Avatar name="김 민아" /></AvatarGroup>))
    .toThrow('AvatarGroup requires a positive integer maxVisible')
  expect(() => render(<AvatarGroup aria-label="참여자" maxVisible={1} overflowLabel="외"><Avatar name="김 민아" /></AvatarGroup>))
    .toThrow('AvatarGroup requires overflowLabel containing {count} when maxVisible is set')
})

test('requires a group name', () => {
  expect(() => render(<AvatarGroup aria-label=" "><Avatar name="김 민아" /></AvatarGroup>))
    .toThrow('AvatarGroup requires aria-label or aria-labelledby')
})
