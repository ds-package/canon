import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'

import { ListRow } from '../../index'

afterEach(cleanup)

test('is one button that reports a press through click and keyboard', async () => {
  const user = userEvent.setup()
  const onPress = vi.fn()
  render(<ListRow title="3월 4일" onPress={onPress} />)
  const row = screen.getByRole('button', { name: '3월 4일' })

  await user.click(row)
  row.focus()
  await user.keyboard('{Enter}')

  expect(onPress).toHaveBeenCalledTimes(2)
})

test('reads the title, description, and trailing value in order', () => {
  render(<ListRow title="3월 4일" description="점심 약속" trailing="2개" leading={<span>화</span>} onPress={() => {}} />)

  expect(screen.getByRole('button').textContent).toBe('화3월 4일점심 약속2개')
})

test('leaves out the description and trailing value when they are not given', () => {
  render(<ListRow title="3월 4일" onPress={() => {}} />)

  expect(screen.getByRole('button').textContent).toBe('3월 4일')
})

test('rejects an empty title', () => {
  expect(() => render(<ListRow title=" " onPress={() => {}} />)).toThrow('ListRow requires a title')
})
