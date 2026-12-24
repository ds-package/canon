import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'

import { ToggleButton } from '../../index'

afterEach(cleanup)

test('toggles aria-pressed with Space and Enter and keeps its label', async () => {
  const user = userEvent.setup()
  render(<ToggleButton>Show grid</ToggleButton>)

  const button = screen.getByRole('button', { name: 'Show grid', pressed: false })
  await user.tab()
  expect(document.activeElement).toBe(button)
  await user.keyboard(' ')
  expect(screen.getByRole('button', { name: 'Show grid', pressed: true })).toBe(button)
  await user.keyboard('{Enter}')
  expect(screen.getByRole('button', { name: 'Show grid', pressed: false })).toBe(button)
})

test('reports controlled changes and ignores input when disabled', async () => {
  const user = userEvent.setup()
  const onCheckedChange = vi.fn()
  const { rerender } = render(<ToggleButton checked onCheckedChange={onCheckedChange}>Pin</ToggleButton>)
  await user.click(screen.getByRole('button', { name: 'Pin' }))
  expect(onCheckedChange).toHaveBeenCalledExactlyOnceWith(false)
  expect(screen.getByRole('button', { name: 'Pin', pressed: true })).toBeTruthy()

  rerender(<ToggleButton checked disabled onCheckedChange={onCheckedChange}>Pin</ToggleButton>)
  const button = screen.getByRole<HTMLButtonElement>('button', { name: 'Pin', pressed: true })
  expect(button.disabled).toBe(true)
  await user.click(button)
  expect(onCheckedChange).toHaveBeenCalledTimes(1)
})

test.each(['sm', 'md', 'lg'] as const)('sets the %s size on the button', (size) => {
  render(<ToggleButton size={size}>Pin</ToggleButton>)
  expect(screen.getByRole('button').getAttribute('data-size')).toBe(size)
})

test('defaults to the supplied pressed state without submitting a form', async () => {
  const user = userEvent.setup()
  const onSubmit = vi.fn((event) => event.preventDefault())
  render(<form onSubmit={onSubmit}><ToggleButton defaultChecked>Pin</ToggleButton></form>)
  await user.click(screen.getByRole('button', { name: 'Pin', pressed: true }))
  expect(screen.getByRole('button', { name: 'Pin', pressed: false })).toBeTruthy()
  expect(onSubmit).not.toHaveBeenCalled()
})
