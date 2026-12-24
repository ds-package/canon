import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { StrictMode } from 'react'
import { afterEach, expect, test, vi } from 'vitest'

import { Button, Dialog, DialogBody, DialogDescription, DialogTitle, DialogTrigger, ToastProvider, useToast, type ToastOptions } from '../../index'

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
  expect(document.activeElement).not.toBe(screen.getByRole('button', { name: 'Dismiss error' }))
})

test.each([
  ['keyboard', 'Dismiss first', 'Dismiss second'],
  ['keyboard', 'Dismiss second', 'Dismiss first'],
  ['virtual', 'Dismiss first', 'Dismiss second'],
] as const)('moves %s focus from %s to %s', async (input, dismissLabel, neighborLabel) => {
  const user = userEvent.setup()
  const options = [
    { ...saved, children: 'First', dismissLabel: 'Dismiss first' },
    { ...saved, children: 'Second', dismissLabel: 'Dismiss second' },
  ]
  render(<ToastProvider><Trigger options={options} /></ToastProvider>)
  await user.click(screen.getByRole('button', { name: 'Show notifications' }))
  const dismiss = screen.getByRole('button', { name: dismissLabel })
  act(() => dismiss.focus())
  if (input === 'keyboard') await user.keyboard('{Enter}')
  else fireEvent.click(dismiss)
  expect(screen.queryByRole('button', { name: dismissLabel })).toBeNull()
  expect(document.activeElement).toBe(screen.getByRole('button', { name: neighborLabel }))
})

test('announces and dismisses a toast while Dialog is open', async () => {
  const user = userEvent.setup()
  render(
    <ToastProvider>
      <DialogTrigger>
        <Button>Open settings</Button>
        <Dialog>
          <DialogTitle>Settings</DialogTitle>
          <DialogDescription>Review your settings.</DialogDescription>
          <DialogBody><Trigger options={[saved]} /></DialogBody>
        </Dialog>
      </DialogTrigger>
    </ToastProvider>,
  )
  await user.click(screen.getByRole('button', { name: 'Open settings' }))
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Show notifications' }))
  const status = screen.getByRole('status')
  expect(status.textContent).toBe('Saved')
  expect(status.closest('[data-react-aria-top-layer="true"]')).toBeTruthy()
  const list = screen.getByRole('list')
  expect(list.getAttribute('data-react-aria-top-layer')).toBe('true')
  expect(list.closest('[inert]')).toBeNull()
  expect(status.closest('[inert]')).toBeNull()
  await user.click(screen.getByRole('button', { name: saved.dismissLabel }))
  expect(status.textContent).toBe('')
  expect(screen.getByRole('dialog')).toBeTruthy()
})

test('keeps only the latest five toasts in the queue and announcements', () => {
  const options = Array.from({ length: 7 }, (_, id) => ({ ...saved, children: String(id) }))
  render(<ToastProvider><Trigger options={options} /></ToastProvider>)
  fireEvent.click(screen.getByRole('button', { name: 'Show notifications' }))
  expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual(['2', '3', '4', '5', '6'])
  expect(screen.getByRole('status').textContent).toBe('23456')
})

test('requires a provider', () => {
  expect(() => render(<Trigger options={[saved]} />)).toThrow('useToast requires ToastProvider')
})

test('dismisses after the configured duration in StrictMode', () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] })
  render(<StrictMode><ToastProvider><Trigger options={[saved]} /></ToastProvider></StrictMode>)
  fireEvent.click(screen.getByRole('button', { name: 'Show notifications' }))
  act(() => vi.advanceTimersByTime(saved.duration - 1))
  expect(screen.getByRole('listitem')).toBeTruthy()
  act(() => vi.advanceTimersByTime(1))
  expect(screen.queryByRole('listitem')).toBeNull()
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
