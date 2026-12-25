import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test } from 'vitest'

import { Stepper } from '../../index'

afterEach(cleanup)

const items = ['Cart', 'Shipping', 'Payment']

test('names an ordered list and updates its single current step without introducing tab stops', async () => {
  const { rerender } = render(<Stepper completeLabel="Complete" label="Checkout" items={items} current="Shipping" />)
  const list = screen.getByRole('list', { name: 'Checkout' })
  const [cart, shipping, payment] = within(list).getAllByRole('listitem')

  expect(cart.getAttribute('data-state')).toBe('complete')
  expect(within(list).getByRole('listitem', { name: 'Cart Complete' })).toBe(cart)
  expect(within(list).queryByRole('listitem', { name: 'Shipping Complete' })).toBeNull()
  expect(cart.querySelector('[aria-hidden="true"] svg')).toBeTruthy()
  expect(cart.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
  expect(shipping.getAttribute('aria-current')).toBe('step')
  expect(payment.getAttribute('data-state')).toBe('upcoming')
  expect(list.querySelectorAll('[aria-current]')).toHaveLength(1)

  const user = userEvent.setup()
  await user.tab()
  expect(document.activeElement).toBe(document.body)

  rerender(<Stepper completeLabel="Complete" label="Checkout" items={items} current="Payment" />)
  expect(shipping.hasAttribute('aria-current')).toBe(false)
  expect(payment.getAttribute('aria-current')).toBe('step')
})

test('requires a visible label, unique step names, and a matching current step', () => {
  expect(() => render(<Stepper label="Checkout" completeLabel=" " items={items} current="Cart" />))
    .toThrow('Stepper requires a non-empty completeLabel')
  expect(() => render(<Stepper completeLabel="Complete" label=" " items={items} current="Cart" />)).toThrow('Stepper requires a visible label')
  expect(() => render(<Stepper completeLabel="Complete" label="Checkout" items={['Cart', 'Cart']} current="Cart" />))
    .toThrow('Stepper requires unique non-empty step names')
  expect(() => render(<Stepper completeLabel="Complete" label="Checkout" items={items} current="Done" />))
    .toThrow('Stepper requires current to match a step')
})
