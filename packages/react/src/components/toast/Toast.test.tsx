import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'

import { ToastProvider, useToast, type ToastOptions } from '../../index'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

function Trigger({ options }: { options: ToastOptions[] }) {
  const showToast = useToast()
  return <button onClick={() => options.forEach(showToast)}>Show notifications</button>
}

const saved = { children: 'Saved', dismissLabel: 'Dismiss saved notification', duration: 1000 }

test('appends messages in order and announces only urgent messages as alerts without moving focus', async () => {
  const user = userEvent.setup()
  render(
    <ToastProvider><Trigger options={[saved, { children: 'Connection lost', dismissLabel: 'Dismiss error', urgent: true }]} /></ToastProvider>,
  )
  const trigger = screen.getByRole('button', { name: 'Show notifications' })
  const status = screen.getByRole('status')
  const alert = screen.getByRole('alert')
  await user.click(trigger)

  expect(document.activeElement).toBe(trigger)
  expect(screen.getByRole('status')).toBe(status)
  expect(status.textContent).toBe('Saved')
  expect(screen.getByRole('alert')).toBe(alert)
  expect(alert.textContent).toBe('Connection lost')
  const entries = within(screen.getByRole('list')).getAllByRole('listitem')
  expect(entries.map((entry) => entry.textContent)).toEqual(['Saved', 'Connection lost'])
  await user.click(within(entries[0]).getByRole('button', { name: saved.dismissLabel }))
  expect(within(screen.getByRole('list')).getAllByRole('listitem')).toHaveLength(1)
})

test('pauses on hover and focus independently and resumes the remaining duration', () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] })
  const advance = (milliseconds: number) => act(() => vi.advanceTimersByTime(milliseconds))
  render(<ToastProvider><Trigger options={[saved]} /></ToastProvider>)
  const trigger = screen.getByRole('button', { name: 'Show notifications' })
  fireEvent.click(trigger)
  const toast = screen.getByRole('listitem')
  const dismiss = screen.getByRole('button', { name: saved.dismissLabel })

  advance(600)
  fireEvent.pointerEnter(toast)
  advance(1000)
  act(() => dismiss.focus())
  fireEvent.pointerLeave(toast)
  advance(1000)
  expect(screen.getByRole('listitem')).toBe(toast)
  act(() => trigger.focus())
  advance(399)
  expect(screen.getByRole('listitem')).toBe(toast)
  advance(1)
  expect(screen.queryByRole('listitem')).toBeNull()
})

test('does not time out a notification that offers an action', () => {
  vi.useFakeTimers()
  const onPress = vi.fn()
  render(<ToastProvider><Trigger options={[{ ...saved, action: { label: 'Undo', onPress } }]} /></ToastProvider>)
  fireEvent.click(screen.getByRole('button', { name: 'Show notifications' }))
  act(() => vi.advanceTimersByTime(10000))
  fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
  expect(onPress).toHaveBeenCalledOnce()
  expect(screen.getByRole('listitem')).toBeTruthy()
})
