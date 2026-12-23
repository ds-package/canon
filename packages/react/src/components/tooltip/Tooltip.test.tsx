import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test } from 'vitest'
import { Button, Popover, Tooltip, type TooltipProps } from '../../index'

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
