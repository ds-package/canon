import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test } from 'vitest'

import { FormLayout, FormLayoutGroup } from '../../index'

afterEach(cleanup)

test('FormLayout names groups and keeps actions after fields in Tab order', async () => {
  const user = userEvent.setup()
  const { container } = render(
    <form>
      <FormLayout actions={<><button type="button">취소</button><button type="submit">저장</button></>}>
        <FormLayoutGroup label="연락처"><input aria-label="이메일" /></FormLayoutGroup>
      </FormLayout>
    </form>,
  )
  const group = screen.getByRole('group', { name: '연락처' })
  const input = within(group).getByRole('textbox', { name: '이메일' })
  expect(group.tagName).toBe('FIELDSET')
  expect(container.querySelectorAll('form')).toHaveLength(1)

  for (const target of [input, screen.getByRole('button', { name: '취소' }), screen.getByRole('button', { name: '저장' })]) {
    await user.tab()
    expect(document.activeElement).toBe(target)
  }
})

test('FormLayoutGroup rejects a blank label', () => {
  expect(() => render(<FormLayoutGroup label=" ">입력</FormLayoutGroup>))
    .toThrow('FormLayoutGroup requires a visible label')
})
