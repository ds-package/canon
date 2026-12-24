import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'

import { Banner } from '../../index'

afterEach(cleanup)

test('announces routine and urgent messages with different roles', () => {
  render(<><Banner tone="negative">Export failed</Banner><Banner urgent>Connection lost</Banner></>)
  expect(screen.getByRole('status').textContent).toBe('Export failed')
  expect(screen.getByRole('alert').textContent).toBe('Connection lost')
})

test('offers a named dismiss button when the caller handles dismissal', async () => {
  const onDismiss = vi.fn()
  render(<Banner dismissLabel="Dismiss export warning" onDismiss={onDismiss}>Export delayed</Banner>)
  await userEvent.setup().click(screen.getByRole('button', { name: 'Dismiss export warning' }))
  expect(onDismiss).toHaveBeenCalledOnce()
})
