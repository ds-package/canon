import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'

import { ComboBox, SelectItem, type ComboBoxProps } from '../../index'

afterEach(cleanup)

const options = [
  <SelectItem key="apple" id="apple">Apple</SelectItem>,
  <SelectItem key="pear" id="pear">Pear</SelectItem>,
  <SelectItem key="peach" id="peach" disabled>Peach</SelectItem>,
]

test('filters and commits one option with the keyboard and submits its id', async () => {
  const onValueChange = vi.fn()
  render(<form><ComboBox emptyMessage="No results" label="Fruit" description="Choose one." name="fruit" onValueChange={onValueChange}>{options}</ComboBox></form>)
  const input = screen.getByRole<HTMLInputElement>('combobox', { name: 'Fruit', description: 'Choose one.' })
  const user = userEvent.setup()
  await user.tab()
  expect(document.activeElement).toBe(input)
  expect(input.matches(':focus-visible')).toBe(true)
  expect(input.getAttribute('aria-expanded')).toBe('false')
  await user.keyboard('pe')
  expect(screen.queryByRole('option', { name: 'Apple' })).toBeNull()
  expect(screen.getByRole('option', { name: 'Peach' }).getAttribute('aria-disabled')).toBe('true')
  await user.keyboard('{ArrowDown}{Enter}')
  expect(input.value).toBe('Pear')
  expect(input.getAttribute('aria-expanded')).toBe('false')
  expect(onValueChange).toHaveBeenCalledWith('pear')
  expect(new FormData(input.form!).get('fruit')).toBe('pear')
  await user.keyboard('{ArrowDown}{Escape}')
  expect(input.getAttribute('aria-expanded')).toBe('false')
  expect(document.activeElement).toBe(input)
})

test('exposes required, error, and disabled states', () => {
  render(<>
    <ComboBox emptyMessage="No results" label="Fruit" required invalid errorMessage="Pick fruit.">{options}</ComboBox>
    <ComboBox emptyMessage="No results" label="Locked fruit" defaultValue="apple" disabled>{options}</ComboBox>
  </>)
  const input = screen.getByRole<HTMLInputElement>('combobox', { name: 'Fruit', description: 'Pick fruit.' })
  expect(input.getAttribute('aria-invalid')).toBe('true')
  expect(input.required).toBe(true)
  expect(screen.getByRole<HTMLInputElement>('combobox', { name: 'Locked fruit' }).disabled).toBe(true)
})

test('opens via the named trigger and shows the localized empty result when typing', async () => {
  const user = userEvent.setup()
  render(<ComboBox label="Fruit" emptyMessage="No fruit matches.">{options}</ComboBox>)
  const trigger = screen.getByRole('button', { name: 'Show suggestions Fruit' })
  expect(trigger.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
  await user.click(trigger)
  expect(screen.getByRole('option', { name: 'Apple' })).toBeTruthy()
  const input = screen.getByRole('combobox', { name: 'Fruit' })
  await user.keyboard('{Escape}zzz')
  expect(input.getAttribute('aria-expanded')).toBe('true')
  expect(screen.getByRole('status').textContent).toBe('No fruit matches.')
  expect(screen.queryByRole('option', { name: 'Apple' })).toBeNull()
  expect(input.hasAttribute('aria-activedescendant')).toBe(false)
})

test('requires a label, a usable error and complete controlled props', () => {
  expect(() => render(<ComboBox label="Fruit" emptyMessage=" ">{options}</ComboBox>))
    .toThrow('ComboBox requires a non-empty emptyMessage')
  expect(() => render(<ComboBox emptyMessage="No results" label=" ">{options}</ComboBox>)).toThrow('ComboBox requires a visible label')
  expect(() => render(<ComboBox emptyMessage="No results" label="Fruit" invalid>{options}</ComboBox>))
    .toThrow('ComboBox requires errorMessage when invalid is true')
  const mixed = { emptyMessage: "No results", label: 'Fruit', value: 'apple', defaultValue: 'pear', children: options } as unknown as ComboBoxProps
  expect(() => render(<ComboBox {...mixed} />)).toThrow('ComboBox cannot use value and defaultValue together')
  const incomplete = { emptyMessage: "No results", label: 'Fruit', value: 'apple', children: options } as ComboBoxProps
  expect(() => render(<ComboBox {...incomplete} />)).toThrow('Controlled ComboBox requires onValueChange')
  const multiple = { emptyMessage: "No results", label: 'Fruit', defaultValue: ['apple', 'pear'], children: options } as unknown as ComboBoxProps
  expect(() => render(<ComboBox {...multiple} />)).toThrow('ComboBox requires a single non-empty string key or null')
})
