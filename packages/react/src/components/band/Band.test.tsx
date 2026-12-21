import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'

import { Band } from '../../index'

afterEach(cleanup)

const base = { label: '여행', 'aria-label': '여행, 3월 4일부터 3월 6일까지', span: 3, past: 1, opens: true, closes: true, selected: false }

test('is a button named by its aria-label and reports a press', async () => {
  const user = userEvent.setup()
  const onPress = vi.fn()
  render(<Band {...base} onPress={onPress} />)

  await user.click(screen.getByRole('button', { name: '여행, 3월 4일부터 3월 6일까지' }))

  expect(onPress).toHaveBeenCalledTimes(1)
})

test('marks the selected band as current', () => {
  render(
    <>
      <Band {...base} selected onPress={() => {}} />
      <Band {...base} aria-label="출장" label="출장" onPress={() => {}} />
    </>,
  )

  expect(screen.getByRole('button', { name: base['aria-label'] }).getAttribute('aria-current')).toBe('true')
  expect(screen.getByRole('button', { name: '출장' }).hasAttribute('aria-current')).toBe(false)
})

test('marks only the ends that open or close in this row', () => {
  render(<Band {...base} opens={false} past={0} onPress={() => {}} />)
  const band = screen.getByRole('button')

  expect(band.hasAttribute('data-opens')).toBe(false)
  expect(band.hasAttribute('data-closes')).toBe(true)
  expect(band.hasAttribute('data-past')).toBe(false)
})

test('rejects a missing name and an impossible range', () => {
  expect(() => render(<Band {...base} label="" onPress={() => {}} />)).toThrow('Band requires a visible label')
  expect(() => render(<Band {...base} aria-label=" " onPress={() => {}} />)).toThrow('Band requires an aria-label')
  expect(() => render(<Band {...base} span={0} onPress={() => {}} />)).toThrow('Band requires span of at least 1')
  expect(() => render(<Band {...base} past={4} onPress={() => {}} />)).toThrow('past between 0 and span')
})
