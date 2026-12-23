import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import { Button, Popover } from '../../index'

afterEach(cleanup)

test.each(['escape', 'outside'])('closes by %s and restores focus', async (dismissal) => {
  const user = userEvent.setup()
  render(
    <>
      <div>Outside</div>
      <Popover trigger={<Button>Settings</Button>} aria-label="Sharing">
        <input aria-label="Link name" />
      </Popover>
    </>,
  )
  const trigger = screen.getByRole('button', { name: 'Settings' })
  expect(trigger.getAttribute('aria-expanded')).toBe('false')
  await user.click(trigger)
  expect(trigger.getAttribute('aria-expanded')).toBe('true')
  expect(screen.getByRole('dialog', { name: 'Sharing' })).toBeTruthy()
  await user.tab()
  expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'Link name' }))

  if (dismissal === 'escape') await user.keyboard('{Escape}')
  else await user.click(screen.getByText('Outside'))

  expect(screen.queryByRole('dialog')).toBeNull()
  expect(trigger.getAttribute('aria-expanded')).toBe('false')
  await waitFor(() => expect(document.activeElement).toBe(trigger))
})

test('reports controlled open changes without opening on its own', async () => {
  const user = userEvent.setup()
  const onOpenChange = vi.fn()
  const onSubmit = vi.fn()
  render(
    <form onSubmit={onSubmit}>
      <Popover trigger={<button>Settings</button>} open={false} onOpenChange={onOpenChange}>Details</Popover>
    </form>,
  )

  await user.click(screen.getByRole('button', { name: 'Settings' }))
  expect(onOpenChange).toHaveBeenCalledWith(true)
  expect(onSubmit).not.toHaveBeenCalled()
  expect(screen.queryByRole('dialog')).toBeNull()
})

test('starts open and restores focus to the trigger after dismissal', async () => {
  const user = userEvent.setup()
  render(<Popover trigger={<Button>Settings</Button>} defaultOpen>Details</Popover>)
  expect(screen.getByRole('dialog', { name: 'Settings' })).toBeTruthy()

  await user.keyboard('{Escape}')
  const trigger = screen.getByRole('button', { name: 'Settings' })
  await waitFor(() => expect(document.activeElement).toBe(trigger))
})
