import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test } from 'vitest'
import { Button, ButtonGroup, Divider, ToggleButton, ToggleButtonGroup, Toolbar } from '../../index'

afterEach(cleanup)

test('moves across enabled actions and tabs into and out of the toolbar once', async () => {
  const user = userEvent.setup()
  render(
    <>
      <button>Before</button>
      <Toolbar aria-label="Edit">
        <Button>Copy</Button>
        <Divider orientation="vertical" />
        <ButtonGroup aria-label="Clipboard">
          <Button disabled>Cut</Button>
          <Button>Paste</Button>
          <Button>Duplicate</Button>
        </ButtonGroup>
      </Toolbar>
      <button>After</button>
    </>,
  )

  expect(screen.getByRole('toolbar', { name: 'Edit' }).getAttribute('aria-orientation')).toBe('horizontal')
  await user.tab()
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Before' }))
  await user.tab()
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Copy' }))
  await user.keyboard('{ArrowRight}')
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Paste' }))
  // jsdom은 keydown 이후 브라우저의 기본 Tab 이동을 실행하지 않는다.
  fireEvent.keyDown(document.activeElement!, { key: 'Tab' })
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Duplicate' }))
  screen.getByRole('button', { name: 'After' }).focus()
  await user.tab({ shift: true })
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Paste' }))
  fireEvent.keyDown(document.activeElement!, { key: 'Tab', shiftKey: true })
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Copy' }))
  await user.tab({ shift: true })
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Before' }))
})

test('uses the referenced name and vertical arrow keys', async () => {
  const user = userEvent.setup()
  render(
    <>
      <p id="view-tools">View</p>
      <Toolbar aria-label=" " aria-labelledby="view-tools" orientation="vertical">
        <Button>Zoom in</Button>
        <Button>Zoom out</Button>
      </Toolbar>
    </>,
  )
  expect(screen.getByRole('toolbar', { name: 'View' }).getAttribute('aria-orientation')).toBe('vertical')
  await user.tab()
  await user.keyboard('{ArrowDown}')
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Zoom out' }))
  await user.keyboard('{ArrowUp}')
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Zoom in' }))
})

test('moves by arrow keys into and out of a nested toggle button group', async () => {
  const user = userEvent.setup()
  render(
    <Toolbar aria-label="Edit">
      <Button>Copy</Button>
      <ToggleButtonGroup aria-label="View" defaultValue={['grid']}>
        <ToggleButton value="grid">Grid</ToggleButton>
        <ToggleButton value="ruler">Ruler</ToggleButton>
      </ToggleButtonGroup>
      <Button>Paste</Button>
    </Toolbar>,
  )
  await user.tab()
  for (const name of ['Grid', 'Ruler', 'Paste']) {
    await user.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(screen.getByRole('button', { name }))
  }
  expect(screen.getByRole('button', { name: 'Grid' }).getAttribute('aria-pressed')).toBe('true')
})

test('rejects an unnamed toolbar', () => {
  expect(() => render(<Toolbar aria-label=" ">Actions</Toolbar>)).toThrow('Toolbar requires aria-label or aria-labelledby')
})

test('rejects an unsupported orientation', () => {
  expect(() => render(<Toolbar aria-label="Edit" orientation={'diagonal' as 'horizontal'}>Actions</Toolbar>))
    .toThrow('Toolbar requires a horizontal or vertical orientation')
})
