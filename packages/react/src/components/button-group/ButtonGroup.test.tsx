import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test } from 'vitest'
import { Button, ButtonGroup } from '../../index'

afterEach(cleanup)

test('names the group and preserves the visual Tab order', async () => {
  render(<><span id="moves">이동</span><ButtonGroup aria-labelledby="moves"><Button>이전</Button><Button>다음</Button></ButtonGroup></>)
  const group = screen.getByRole('group', { name: '이동' })
  const user = userEvent.setup()
  for (const button of group.querySelectorAll('button')) {
    await user.tab()
    expect(document.activeElement).toBe(button)
  }
})

test('rejects a blank group name', () => {
  expect(() => render(<ButtonGroup aria-label=" "><Button>저장</Button></ButtonGroup>))
    .toThrow('ButtonGroup requires aria-label or aria-labelledby')
})
