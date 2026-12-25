import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'

import { Slider, type SliderProps } from '../../index'

afterEach(cleanup)

test('labels the range, exposes bounds, and submits numeric changes', async () => {
  const onValueChange = vi.fn()
  render(<form>
    <Slider label="Volume" name="volume" minValue={10} maxValue={90} step={5} defaultValue={30}
      description="Choose the volume." invalid errorMessage="Choose at least 40." onValueChange={onValueChange} />
    <Slider label="Locked volume" disabled />
  </form>)

  const range = screen.getByRole<HTMLInputElement>('slider', { name: 'Volume', description: 'Choose the volume. Choose at least 40.' })
  expect([range.min, range.max, range.step]).toEqual(['10', '90', '5'])
  expect(range.getAttribute('aria-invalid')).toBe('true')
  const user = userEvent.setup()
  await user.tab()
  expect(document.activeElement).toBe(range)
  expect(range.matches(':focus-visible')).toBe(true)
  await user.tab()
  expect(screen.getByRole<HTMLInputElement>('slider', { name: 'Locked volume' }).disabled).toBe(true)
  expect(document.activeElement).toBe(document.body)
  fireEvent.change(range, { target: { value: '40' } })
  expect(onValueChange).toHaveBeenCalledWith(40)
  expect(new FormData(range.form!).get('volume')).toBe('40')
})

test('rejects empty labels, missing errors, invalid ranges and non-scalar values', () => {
  expect(() => render(<Slider label=" " />)).toThrow('Field requires a visible label')
  expect(() => render(<Slider label="Volume" invalid />)).toThrow('Field requires errorMessage when invalid is true')
  expect(() => render(<Slider label="Volume" minValue={20} maxValue={10} />))
    .toThrow('Slider requires finite bounds with minValue below maxValue and a positive step')
  const range = { label: 'Volume', defaultValue: [10, 20] } as unknown as SliderProps
  expect(() => render(<Slider {...range} />)).toThrow('Slider requires a single finite value within its bounds')
})

test('enforces controlled value handling', () => {
  const mixed = { label: 'Volume', value: 10, defaultValue: 20 } as unknown as SliderProps
  expect(() => render(<Slider {...mixed} />)).toThrow('Slider cannot use value and defaultValue together')
  const incomplete = { label: 'Volume', value: 10 } as SliderProps
  expect(() => render(<Slider {...incomplete} />)).toThrow('Controlled Slider requires onValueChange')
})
