import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'

import { Spinner } from '../../index'

afterEach(cleanup)

test('exposes a named indeterminate progress bar and hides a decorative spinner', () => {
  const { container } = render(<><Spinner size="lg" aria-label="Uploading files" /><Spinner aria-hidden /></>)
  const progress = screen.getByRole('progressbar', { name: 'Uploading files' })
  expect(progress.getAttribute('data-size')).toBe('lg')
  expect(progress.hasAttribute('aria-valuenow')).toBe(false)
  expect(screen.getAllByRole('progressbar')).toHaveLength(1)
  expect(container.querySelector('.canon-spinner[aria-hidden=true]')).toBeTruthy()
})

test('rejects a blank accessible name', () => {
  expect(() => render(<Spinner aria-label=" " />)).toThrow('Spinner requires a non-empty aria-label or aria-hidden')
})
