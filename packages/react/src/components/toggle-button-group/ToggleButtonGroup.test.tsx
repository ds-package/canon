import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import { ToggleButton, ToggleButtonGroup, Tooltip, type ToggleButtonGroupProps } from '../../index'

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

test('rejects unnamed groups', () => {
  expect(() => render(<ToggleButtonGroup aria-label=""><ToggleButton value="grid">격자</ToggleButton></ToggleButtonGroup>))
    .toThrow('ToggleButtonGroup requires aria-label or aria-labelledby')
})

test.each([undefined, '', ' '])('requires a non-empty value on each toggle: %j', (value) => {
  expect(() => render(<ToggleButtonGroup aria-label="표시 옵션"><ToggleButton value={value}>격자</ToggleButton></ToggleButtonGroup>))
    .toThrow('ToggleButtonGroup requires a non-empty value on each child')
})

test.each([
  { checked: false, onCheckedChange: vi.fn() } as const,
  { defaultChecked: false } as const,
  { onCheckedChange: vi.fn() } as const,
])('rejects direct checked props in a group: %j', (props) => {
  expect(() => render(
    <ToggleButtonGroup aria-label="표시 옵션"><ToggleButton value="grid" {...props}>격자</ToggleButton></ToggleButtonGroup>,
  )).toThrow('ToggleButton in ToggleButtonGroup cannot use checked, defaultChecked, or onCheckedChange')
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

test('toggles a Tooltip trigger with the keyboard and describes it on focus', async () => {
  const user = userEvent.setup()
  render(
    <ToggleButtonGroup aria-label="표시 옵션">
      <Tooltip trigger={<ToggleButton value="grid">격자</ToggleButton>}>편집 영역에 격자를 표시합니다.</Tooltip>
    </ToggleButtonGroup>,
  )
  const button = screen.getByRole('button', { name: '격자', pressed: false })
  await user.tab()
  expect(document.activeElement).toBe(button)
  expect(button.getAttribute('aria-describedby')).toBe(screen.getByRole('tooltip').id)
  await user.keyboard(' ')
  expect(screen.getByRole('button', { name: '격자', pressed: true })).toBe(button)
  await user.keyboard('{Enter}')
  expect(screen.getByRole('button', { name: '격자', pressed: false })).toBe(button)
})

test('preserves text children and keeps selected values when a toggle is temporarily hidden', async () => {
  const onValueChange = vi.fn()
  function group(showGrid: boolean) {
    return (
      <ToggleButtonGroup aria-label="표시 옵션" defaultValue={['grid']} onValueChange={onValueChange}>
        편집 화면
        {showGrid && <ToggleButton value="grid">격자</ToggleButton>}
        <ToggleButton value="ruler">눈금자</ToggleButton>
      </ToggleButtonGroup>
    )
  }

  const { rerender } = render(group(false))
  expect(screen.getByRole('group', { name: '표시 옵션' }).textContent).toContain('편집 화면')
  await userEvent.click(screen.getByRole('button', { name: '눈금자', pressed: false }))
  expect(onValueChange).toHaveBeenLastCalledWith(['grid', 'ruler'])
  rerender(group(true))
  expect(screen.getByRole('button', { name: '격자', pressed: true })).toBeTruthy()
  expect(screen.getByRole('button', { name: '눈금자', pressed: true })).toBeTruthy()
})
