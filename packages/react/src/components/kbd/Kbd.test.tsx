import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'

import { Kbd } from '../../index'

afterEach(cleanup)

test('keeps each key in a native kbd element and the separator in the sentence', () => {
  render(<p><Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>를 누르세요.</p>)
  expect(screen.getByText('Ctrl').tagName).toBe('KBD')
  expect(screen.getByText('K').tagName).toBe('KBD')
  expect(screen.getByRole('paragraph').textContent).toBe('Ctrl + K를 누르세요.')
})
