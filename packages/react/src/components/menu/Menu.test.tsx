import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import { Button, Menu, MenuItem, Popover, type MenuProps } from '../../index'

afterEach(cleanup)

function actions(onPress?: () => void) {
  return (
    <Menu trigger={<Button>Actions</Button>}>
      <MenuItem id="rename" onPress={onPress}>Rename</MenuItem>
      <MenuItem id="duplicate">Duplicate</MenuItem>
      <MenuItem id="archive">Archive</MenuItem>
    </Menu>
  )
}

test('opens via keyboard, moves between items, and returns focus on Escape', async () => {
  const user = userEvent.setup()
  render(actions())
  const trigger = screen.getByRole('button', { name: 'Actions' })
  await user.tab()
  await user.keyboard('{Enter}')

  expect(['menu', 'true']).toContain(trigger.getAttribute('aria-haspopup'))
  expect(trigger.getAttribute('aria-expanded')).toBe('true')
  expect(screen.getByRole('menu', { name: 'Actions' })).toBeTruthy()
  const [first, middle, last] = screen.getAllByRole('menuitem')
  expect(document.activeElement).toBe(first)
  await user.keyboard('{ArrowDown}')
  expect(document.activeElement).toBe(middle)
  await user.keyboard('{End}')
  expect(document.activeElement).toBe(last)
  await user.keyboard('{ArrowUp}')
  expect(document.activeElement).toBe(middle)
  await user.keyboard('{Home}')
  expect(document.activeElement).toBe(first)
  await user.keyboard('{Escape}')

  expect(screen.queryByRole('menu')).toBeNull()
  await waitFor(() => expect(document.activeElement).toBe(trigger))
})

test('clicking outside closes without running a command, and pressing an item runs it', async () => {
  const user = userEvent.setup()
  const onPress = vi.fn()
  render(<><div>Outside</div>{actions(onPress)}</>)
  const trigger = screen.getByRole('button', { name: 'Actions' })
  await user.click(trigger)
  await user.click(screen.getByText('Outside'))
  expect(screen.queryByRole('menu')).toBeNull()
  expect(onPress).not.toHaveBeenCalled()

  await user.click(trigger)
  await user.click(screen.getByRole('menuitem', { name: 'Rename' }))
  expect(onPress).toHaveBeenCalledTimes(1)
  expect(screen.queryByRole('menu')).toBeNull()
})

test('Escape closes only the innermost overlay', async () => {
  const user = userEvent.setup()
  render(
    <Popover trigger={<button>Settings</button>}>
      <input aria-label="Search settings" />
      {actions()}
      <button>More settings</button>
    </Popover>,
  )
  const popoverTrigger = screen.getByRole('button', { name: 'Settings' })
  await user.click(popoverTrigger)
  const menuTrigger = screen.getByRole('button', { name: 'Actions' })
  await user.click(menuTrigger)
  expect(screen.getByRole('menu').querySelector('input, button')).toBeNull()

  await user.keyboard('{Escape}')
  expect(screen.queryByRole('menu')).toBeNull()
  expect(screen.getByRole('dialog')).toBeTruthy()
  await waitFor(() => expect(document.activeElement).toBe(menuTrigger))

  await user.keyboard('{Escape}')
  expect(screen.queryByRole('dialog')).toBeNull()
  await waitFor(() => expect(document.activeElement).toBe(popoverTrigger))
})

test('rejects standalone inputs as menu children', () => {
  const children = <input /> as unknown as MenuProps['children']
  expect(() => render(<Menu trigger={<button>Actions</button>}>{children}</Menu>)).toThrow(
    'Menu only accepts direct MenuItem children',
  )
})

test('skips disabled items and does not run their commands', async () => {
  const user = userEvent.setup()
  const onPress = vi.fn()
  render(
    <Menu trigger={<Button>Actions</Button>}>
      <MenuItem id="rename">Rename</MenuItem>
      <MenuItem id="archive" disabled onPress={onPress}>Archive</MenuItem>
      <MenuItem id="duplicate">Duplicate</MenuItem>
    </Menu>,
  )
  await user.tab()
  await user.keyboard('{Enter}{ArrowDown}')
  expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Duplicate' }))

  const disabled = screen.getByRole('menuitem', { name: 'Archive' })
  expect(disabled.getAttribute('aria-disabled')).toBe('true')
  await user.click(disabled)
  expect(onPress).not.toHaveBeenCalled()
  expect(screen.getByRole('menu')).toBeTruthy()
})

test.each([
  [{ open: false, defaultOpen: true, onOpenChange: vi.fn() }, 'Menu cannot use open and defaultOpen together'],
  [{ open: false }, 'Controlled Menu requires onOpenChange'],
] as const)('rejects invalid open state %j', (state, error) => {
  const props = {
    ...state,
    trigger: <Button>Actions</Button>,
    children: <MenuItem id="rename">Rename</MenuItem>,
  } as unknown as MenuProps
  expect(() => render(<Menu {...props} />)).toThrow(error)
})
