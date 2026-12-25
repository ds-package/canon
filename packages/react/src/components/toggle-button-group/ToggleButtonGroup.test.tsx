import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import { ToggleButton, ToggleButtonGroup, type ToggleButtonGroupProps } from '../../index'

afterEach(cleanup)

test('toggles multiple buttons with the keyboard and skips the disabled item', async () => {
  const onValueChange = vi.fn()
  render(
    <ToggleButtonGroup aria-label="표시 옵션" defaultValue={['grid']} onValueChange={onValueChange}>
      <ToggleButton value="grid">격자</ToggleButton>
      <ToggleButton value="ruler" disabled>눈금자</ToggleButton>
      <ToggleButton value="guides">안내선</ToggleButton>
    </ToggleButtonGroup>,
  )
  expect(screen.getByRole('group', { name: '표시 옵션' })).toBeTruthy()
  const grid = screen.getByRole('button', { name: '격자', pressed: true })
  const guides = screen.getByRole('button', { name: '안내선', pressed: false })
  expect(screen.getByRole('button', { name: '눈금자', pressed: false }).getAttribute('disabled')).not.toBeNull()

  const user = userEvent.setup()
  await user.tab()
  expect(document.activeElement).toBe(grid)
  await user.tab()
  expect(document.activeElement).toBe(guides)
  await user.keyboard(' ')
  expect(guides.getAttribute('aria-pressed')).toBe('true')
  expect(onValueChange).toHaveBeenLastCalledWith(['grid', 'guides'])
  await user.keyboard('{Enter}')
  expect(guides.getAttribute('aria-pressed')).toBe('false')
  expect(onValueChange).toHaveBeenLastCalledWith(['grid'])
})

test('reports a controlled change without replacing the supplied state', async () => {
  const onValueChange = vi.fn()
  render(<ToggleButtonGroup aria-label="표시 옵션" value={[]} onValueChange={onValueChange}><ToggleButton value="grid">격자</ToggleButton></ToggleButtonGroup>)
  const button = screen.getByRole('button', { name: '격자', pressed: false })
  await userEvent.click(button)
  expect(onValueChange).toHaveBeenCalledWith(['grid'])
  expect(button.getAttribute('aria-pressed')).toBe('false')
})

test('rejects unnamed groups and duplicate values', () => {
  expect(() => render(<ToggleButtonGroup aria-label=""><ToggleButton value="grid">격자</ToggleButton></ToggleButtonGroup>))
    .toThrow('ToggleButtonGroup requires aria-label or aria-labelledby')
  expect(() => render(
    <ToggleButtonGroup aria-label="표시 옵션"><ToggleButton value="grid">격자</ToggleButton><ToggleButton value="grid">안내선</ToggleButton></ToggleButtonGroup>,
  )).toThrow('ToggleButtonGroup requires unique child values')
})

test('requires each toggle to have a value', () => {
  expect(() => render(<ToggleButtonGroup aria-label="표시 옵션"><ToggleButton>격자</ToggleButton></ToggleButtonGroup>))
    .toThrow('ToggleButtonGroup requires a non-empty value on each child')
})

test.each([
  [{ value: [], defaultValue: ['grid'], onValueChange: vi.fn() }, 'ToggleButtonGroup cannot use value and defaultValue together'],
  [{ value: [] }, 'Controlled ToggleButtonGroup requires onValueChange'],
])('rejects invalid controlled props %j', (props, message) => {
  const groupProps = { ...props, 'aria-label': '표시 옵션', children: <ToggleButton value="grid">격자</ToggleButton> }
  expect(() => render(<ToggleButtonGroup {...groupProps as unknown as ToggleButtonGroupProps} />)).toThrow(message)
})

test('keeps the selected value when the children are reordered', () => {
  const grid = <ToggleButton value="grid">격자</ToggleButton>
  const ruler = <ToggleButton value="ruler">눈금자</ToggleButton>
  const { rerender } = render(<ToggleButtonGroup aria-label="표시 옵션" defaultValue={['grid']}>{grid}{ruler}</ToggleButtonGroup>)
  rerender(<ToggleButtonGroup aria-label="표시 옵션">{ruler}{grid}</ToggleButtonGroup>)
  expect(screen.getByRole('button', { name: '격자', pressed: true })).toBeTruthy()
  expect(screen.getByRole('button', { name: '눈금자', pressed: false })).toBeTruthy()
})
