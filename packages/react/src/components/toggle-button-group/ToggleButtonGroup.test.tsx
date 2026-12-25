import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import { ToggleButton, ToggleButtonGroup } from '../../index'

afterEach(cleanup)

test('toggles multiple buttons with the keyboard and skips the disabled item', async () => {
  const onValueChange = vi.fn()
  render(
    <ToggleButtonGroup aria-label="표시 옵션" values={['grid', 'ruler', 'guides']} defaultValue={['grid']} onValueChange={onValueChange}>
      <ToggleButton>격자</ToggleButton>
      <ToggleButton disabled>눈금자</ToggleButton>
      <ToggleButton>안내선</ToggleButton>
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
  render(<ToggleButtonGroup aria-label="표시 옵션" values={['grid']} value={[]} onValueChange={onValueChange}><ToggleButton>격자</ToggleButton></ToggleButtonGroup>)
  const button = screen.getByRole('button', { name: '격자', pressed: false })
  await userEvent.click(button)
  expect(onValueChange).toHaveBeenCalledWith(['grid'])
  expect(button.getAttribute('aria-pressed')).toBe('false')
})

test('rejects unnamed groups and duplicate values', () => {
  expect(() => render(<ToggleButtonGroup aria-label="" values={['grid']}><ToggleButton>격자</ToggleButton></ToggleButtonGroup>))
    .toThrow('ToggleButtonGroup requires aria-label or aria-labelledby')
  expect(() => render(
    <ToggleButtonGroup aria-label="표시 옵션" values={['grid', 'grid']}><ToggleButton>격자</ToggleButton><ToggleButton>안내선</ToggleButton></ToggleButtonGroup>,
  )).toThrow('ToggleButtonGroup requires one unique non-empty value per child')
})
