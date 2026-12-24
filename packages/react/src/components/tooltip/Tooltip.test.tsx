import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test } from 'vitest'
import { Button, Dialog, DialogDescription, DialogTitle, DialogTrigger, Popover, Tooltip, type TooltipProps } from '../../index'

afterEach(cleanup)

test('opens on keyboard focus and describes its trigger until Escape', async () => {
  const user = userEvent.setup()
  render(<Tooltip trigger={<Button>Copy</Button>}>Copies the link.</Tooltip>)
  const trigger = screen.getByRole('button', { name: 'Copy' })

  await user.tab()
  expect(document.activeElement).toBe(trigger)
  expect(trigger.getAttribute('aria-describedby')).toBe(screen.getByRole('tooltip').id)

  await user.keyboard('{Escape}')
  expect(screen.queryByRole('tooltip')).toBeNull()
  expect(trigger.hasAttribute('aria-describedby')).toBe(false)
  expect(document.activeElement).toBe(trigger)
})

test('stays open when moving from trigger to tooltip, then closes on leave', async () => {
  const user = userEvent.setup()
  render(<Tooltip trigger={<button>Copy</button>}>Copies the link.</Tooltip>)
  const trigger = screen.getByRole('button', { name: 'Copy' })

  fireEvent.pointerMove(document.body, { pointerType: 'mouse' })
  await user.hover(trigger)
  const tooltip = await screen.findByText('Copies the link.', {}, { timeout: 2500 })
  await user.unhover(trigger)
  await user.hover(tooltip)
  await new Promise((resolve) => setTimeout(resolve, 550))
  expect(screen.getByRole('tooltip')).toBeTruthy()

  await user.unhover(tooltip)
  await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull())
})

test.each([
  <Button aria-describedby="existing second">Copy</Button>,
  <button aria-describedby="existing second">Copy</button>,
])('keeps existing description IDs as the tooltip opens and closes', async (button) => {
  const user = userEvent.setup()
  render(
    <>
      <p id="existing">Existing help.</p>
      <p id="second">More help.</p>
      <Tooltip trigger={button}>Copies the link.</Tooltip>
    </>,
  )
  const trigger = screen.getByRole('button', { name: 'Copy' })
  expect(trigger.getAttribute('aria-describedby')).toBe('existing second')

  await user.tab()
  expect(trigger.getAttribute('aria-describedby')).toBe(`existing second ${screen.getByRole('tooltip').id}`)

  await user.keyboard('{Escape}')
  expect(trigger.getAttribute('aria-describedby')).toBe('existing second')
})

test('exposes the tooltip inside a Dialog and handles Escape first', async () => {
  const user = userEvent.setup()
  render(
    <DialogTrigger>
      <Button>Settings</Button>
      <Dialog>
        <DialogTitle>Sharing settings</DialogTitle>
        <DialogDescription>Manage the shared link.</DialogDescription>
        <Tooltip trigger={<Button>Copy</Button>}>Copies the link.</Tooltip>
      </Dialog>
    </DialogTrigger>,
  )
  await user.click(screen.getByRole('button', { name: 'Settings' }))
  await user.tab()
  const trigger = screen.getByRole('button', { name: 'Copy' })
  expect(trigger.getAttribute('aria-describedby')).toBe(screen.getByRole('tooltip').id)

  await user.keyboard('{Escape}')
  expect(screen.queryByRole('tooltip')).toBeNull()
  expect(screen.getByRole('dialog', { name: 'Sharing settings' })).toBeTruthy()
})

test('Escape dismisses a tooltip before its containing popover', async () => {
  const user = userEvent.setup()
  render(
    <Popover trigger={<Button>Settings</Button>}>
      <Tooltip trigger={<Button>Copy</Button>}>Copies the link.</Tooltip>
    </Popover>,
  )
  await user.click(screen.getByRole('button', { name: 'Settings' }))
  await user.tab()
  expect(screen.getByRole('tooltip')).toBeTruthy()

  await user.keyboard('{Escape}')
  expect(screen.queryByRole('tooltip')).toBeNull()
  expect(screen.getByRole('dialog')).toBeTruthy()

  await user.keyboard('{Escape}')
  expect(screen.queryByRole('dialog')).toBeNull()
})

test('rejects interactive tooltip content', () => {
  const children = <button>More</button> as unknown as TooltipProps['children']
  expect(() => render(<Tooltip trigger={<Button>Copy</Button>}>{children}</Tooltip>)).toThrow(
    'Tooltip requires non-empty text children',
  )
})
