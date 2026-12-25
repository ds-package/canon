import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'

import { ProgressBar } from '../../index'

afterEach(cleanup)

test('exposes a named value and bounds and removes the value when progress is unknown', () => {
  const { rerender } = render(<ProgressBar aria-label="파일 업로드" value={0} maxValue={5} />)
  const progress = screen.getByRole('progressbar', { name: '파일 업로드', value: { min: 0, max: 5, now: 0 } })
  expect(progress.tagName).toBe('PROGRESS')
  expect(progress.hasAttribute('data-indeterminate')).toBe(false)

  rerender(<ProgressBar aria-label="파일 업로드" value={5} maxValue={5} />)
  expect(progress.getAttribute('aria-valuenow')).toBe('5')

  rerender(<ProgressBar aria-label="파일 업로드" />)
  expect(progress.getAttribute('aria-valuemax')).toBe('100')
  expect(progress.hasAttribute('aria-valuenow')).toBe(false)
  expect(progress.hasAttribute('value')).toBe(false)
  expect(progress.hasAttribute('data-indeterminate')).toBe(true)
})

test.each([
  [{ 'aria-label': ' ' }, 'ProgressBar requires a non-empty aria-label'],
  [{ maxValue: 0 }, 'ProgressBar requires a positive finite maxValue'],
] as const)('rejects invalid props %j', (props, message) => {
  expect(() => render(<ProgressBar {...{ 'aria-label': '업로드', ...props }} />)).toThrow(message)
})

test.each([
  [-1, 0],
  [6, 5],
  [NaN, 0],
  [-Infinity, 0],
  [Infinity, 5],
])('renders value %s as %s within the known range', (value, expected) => {
  render(<ProgressBar aria-label="업로드" value={value} maxValue={5} />)
  const progress = screen.getByRole<HTMLProgressElement>('progressbar', { name: '업로드', value: { now: expected } })
  expect(progress.value).toBe(expected)
  expect(progress.hasAttribute('data-indeterminate')).toBe(false)
})
