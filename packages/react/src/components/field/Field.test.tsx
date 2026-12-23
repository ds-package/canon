import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test } from 'vitest'
import { Field } from '../../index'

afterEach(cleanup)

test('requires a visible label', () => {
  expect(() => render(<Field label=" ">{(props) => <input {...props} />}</Field>))
    .toThrow('Field requires a visible label')
})

test.each([undefined, ' ', false])('requires an error message when invalid (received %s)', (errorMessage) => {
  expect(() => render(
    <Field label="Email" invalid errorMessage={errorMessage}>{(props) => <input {...props} />}</Field>,
  )).toThrow('Field requires errorMessage when invalid is true')
})

test('labels the control and focuses it when the label is clicked', async () => {
  const user = userEvent.setup()
  render(<Field label="Email">{(props) => <input {...props} />}</Field>)

  const input = screen.getByRole('textbox', { name: 'Email' })
  await user.click(screen.getByText('Email'))
  expect(document.activeElement).toBe(input)
  expect(input.hasAttribute('aria-describedby')).toBe(false)
  expect(input.hasAttribute('aria-invalid')).toBe(false)
})

test('describes each control with its own messages and hides the error when valid', () => {
  const field = (invalid: boolean) => (
    <>
      <Field label="Email" description="Use your work email." invalid={invalid} errorMessage="Enter a valid email.">
        {(props) => <input {...props} />}
      </Field>
      <Field label="Name" description="Use your full name.">
        {(props) => <textarea {...props} />}
      </Field>
    </>
  )
  const { rerender } = render(field(true))
  const input = screen.getByRole('textbox', {
    name: 'Email',
    description: 'Use your work email. Enter a valid email.',
  })
  expect(input.getAttribute('aria-invalid')).toBe('true')
  expect(input.getAttribute('aria-describedby')?.split(' ')).toHaveLength(2)
  screen.getByRole('textbox', { name: 'Name', description: 'Use your full name.' })

  rerender(field(false))
  expect(input.hasAttribute('aria-invalid')).toBe(false)
  expect(screen.queryByText('Enter a valid email.')).toBeNull()
  screen.getByRole('textbox', { name: 'Email', description: 'Use your work email.' })
})

test('passes disabled through to the control', async () => {
  const user = userEvent.setup()
  render(<Field label="Email" disabled>{(props) => <input {...props} />}</Field>)

  const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Email' })
  expect(input.disabled).toBe(true)
  await user.click(screen.getByText('Email'))
  expect(document.activeElement).not.toBe(input)
})
