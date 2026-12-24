import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'

import { SegmentedControl, SegmentedControlOption, type SegmentedControlProps } from '../../index'

afterEach(cleanup)

const options = (
  <>
    <SegmentedControlOption value="grid">Grid</SegmentedControlOption>
    <SegmentedControlOption value="map" disabled>Map</SegmentedControlOption>
    <SegmentedControlOption value="list">List</SegmentedControlOption>
  </>
)

test('labels the radio group and selects with arrow keys, skipping disabled options', async () => {
  const user = userEvent.setup()
  render(<SegmentedControl aria-label="View" defaultValue="grid">{options}</SegmentedControl>)

  expect(screen.getByRole('radiogroup', { name: 'View' })).toBeTruthy()
  const [grid, map, list] = screen.getAllByRole<HTMLInputElement>('radio')
  expect(grid.checked).toBe(true)
  expect(map.disabled).toBe(true)
  await user.tab()
  expect(document.activeElement).toBe(grid)
  await user.keyboard('{ArrowRight}')
  expect(document.activeElement).toBe(list)
  expect(list.checked).toBe(true)
  expect(grid.checked).toBe(false)
  await user.keyboard('{ArrowDown}')
  expect(document.activeElement).toBe(grid)
  expect(grid.checked).toBe(true)
  await user.keyboard('{ArrowLeft}')
  expect(document.activeElement).toBe(list)
  expect(list.checked).toBe(true)
})

test('uses an external label and reports controlled selection', async () => {
  const user = userEvent.setup()
  const onValueChange = vi.fn()
  render(
    <>
      <span id="view-label">View</span>
      <SegmentedControl aria-labelledby="view-label" value="grid" onValueChange={onValueChange}>
        {options}
      </SegmentedControl>
    </>,
  )
  expect(screen.getByRole('radiogroup', { name: 'View' })).toBeTruthy()
  await user.click(screen.getByRole('radio', { name: 'List' }))
  expect(onValueChange).toHaveBeenCalledWith('list')
  expect(screen.getByRole<HTMLInputElement>('radio', { name: 'Grid' }).checked).toBe(true)
})

test('requires a group name and unique option values', () => {
  expect(() => render(<SegmentedControl {...({ children: options } as SegmentedControlProps)} />)).toThrow(
    'SegmentedControl requires aria-label or aria-labelledby',
  )
  expect(() => render(
    <SegmentedControl aria-label="View">
      <SegmentedControlOption value="grid">Grid</SegmentedControlOption>
      <SegmentedControlOption value="grid">Other grid</SegmentedControlOption>
    </SegmentedControl>,
  )).toThrow('SegmentedControl option values must be unique')
})

test('disables all options while retaining the selected value', async () => {
  const user = userEvent.setup()
  const onValueChange = vi.fn()
  render(<SegmentedControl aria-label="View" disabled defaultValue="grid" onValueChange={onValueChange}>{options}</SegmentedControl>)
  const radios = screen.getAllByRole<HTMLInputElement>('radio')
  expect(radios.every((radio) => radio.disabled)).toBe(true)
  await user.click(radios[2])
  expect(onValueChange).not.toHaveBeenCalled()
  expect(radios[0].checked).toBe(true)
})

test.each(['sm', 'md', 'lg'] as const)('sets the %s size on the radio group', (size) => {
  render(<SegmentedControl aria-label="View" size={size}>{options}</SegmentedControl>)
  expect(screen.getByRole('radiogroup').getAttribute('data-size')).toBe(size)
})
