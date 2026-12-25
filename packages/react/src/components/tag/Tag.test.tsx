import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'

import { Tag, type TagProps } from '../../index'

afterEach(cleanup)

test('renders a static value and a named keyboard-operable removal button', async () => {
  const user = userEvent.setup()
  const onDismiss = vi.fn()
  render(<>
    <Tag>Design</Tag>
    <Tag variant="outline" tone="informative" onDismiss={onDismiss} dismissLabel="Remove Research">Research</Tag>
  </>)

  expect(screen.getByText('Design').getAttribute('data-tone')).toBe('neutral')
  const button = screen.getByRole('button', { name: 'Remove Research' })
  expect(button.parentElement?.getAttribute('data-variant')).toBe('outline')
  expect(button.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
  await user.tab()
  expect(document.activeElement).toBe(button)
  expect(button.hasAttribute('data-focus-visible')).toBe(true)
  await user.keyboard('{Enter}[Space]')
  expect(onDismiss).toHaveBeenCalledTimes(2)
})

test('requires visible text and an accessible name for removal', () => {
  expect(() => render(<Tag> </Tag>)).toThrow('Tag requires non-empty text children')
  expect(() => render(<Tag onDismiss={() => {}} dismissLabel="">Design</Tag>))
    .toThrow('Tag requires onDismiss and a non-empty dismissLabel for removal')
  expect(() => render(<Tag {...({ children: 'Design', dismissLabel: 'Remove Design' } as TagProps)} />))
    .toThrow('Tag requires onDismiss when dismissLabel is set')
})
