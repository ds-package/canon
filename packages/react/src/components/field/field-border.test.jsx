import { readFileSync } from 'node:fs'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import React from 'react'
import { afterEach, beforeAll, test, expect } from 'vitest'

import { ComboBox, NumberField, Select, SelectItem, TextArea, TextField } from '../../index'

beforeAll(() => {
  const styles = [
    '../text-field/text-field.css',
    '../text-area/text-area.css',
    '../number-field/number-field.css',
    '../select/trigger-states.css',
  ]
  const style = document.createElement('style')
  style.textContent = styles.map((file) => readFileSync(new URL(file, import.meta.url), 'utf8')).join('\n')
    .replaceAll('var(--semantic-border-selected)', 'blue')
    .replaceAll('var(--semantic-status-negative-default)', 'red')
  document.head.append(style)
  return () => style.remove()
})

afterEach(cleanup)

const invalidField = { label: 'Field', invalid: true, errorMessage: 'Check this value.' }

test.each([
  ['TextField', <TextField {...invalidField} />, 'textbox', '.canon-text-field-input'],
  ['TextArea', <TextArea {...invalidField} />, 'textbox', '.canon-text-area-input'],
  ['NumberField', <NumberField {...invalidField} />, 'textbox', '.canon-number-field-group'],
  ['ComboBox', <ComboBox {...invalidField} emptyMessage="No results">
    <SelectItem id="apple">Apple</SelectItem>
  </ComboBox>, 'combobox', '.canon-text-field-input'],
])('%s keeps the error border while editing', (_name, field, role, selector) => {
  const { container } = render(field)
  const input = screen.getByRole(role)
  const border = container.querySelector(selector)
  input.focus()
  expect(document.activeElement).toBe(input)
  const focusedStyle = getComputedStyle(border)
  expect(focusedStyle.borderTopColor).toBe('rgb(255, 0, 0)')
  expect(focusedStyle.outlineStyle).not.toBe('solid')
  expect(getComputedStyle(input).outline).toBe('none')
})

test('Select keeps the error border while the list is open', async () => {
  const user = userEvent.setup()
  render(<Select {...invalidField}><SelectItem id="apple">Apple</SelectItem></Select>)
  const trigger = screen.getByRole('button')
  expect(getComputedStyle(trigger).borderTopColor).toBe('rgb(255, 0, 0)')
  await user.click(trigger)
  expect(trigger.getAttribute('aria-expanded')).toBe('true')
  const openStyle = getComputedStyle(trigger)
  expect(openStyle.borderTopColor).toBe('rgb(255, 0, 0)')
  expect(openStyle.outlineStyle).not.toBe('solid')
})

test('a disabled field shows no border even when invalid', () => {
  const { container } = render(<TextField label="Field" disabled invalid errorMessage="Check this value." />)
  expect(getComputedStyle(container.querySelector('.canon-text-field-input')).borderTopColor).toBe('rgba(0, 0, 0, 0)')
})
