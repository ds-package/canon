import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test } from 'vitest'
import { AspectRatio, FormLayout, FormLayoutGroup, Grid, Section, type AspectRatioProps, type GridProps } from '../index'

afterEach(cleanup)

test('AspectRatio preserves the child name and role without adding a wrapper role', () => {
  const { container } = render(<AspectRatio ratio="3/4"><img src="/cover.jpg" alt="보고서 표지" /></AspectRatio>)
  expect(screen.getByRole('img', { name: '보고서 표지' }).tagName).toBe('IMG')
  expect(container.firstElementChild?.getAttribute('data-ratio')).toBe('3/4')
  expect(container.querySelector('[role]')).toBeNull()
})

test('AspectRatio rejects unsupported ratios', () => {
  expect(() => render(<AspectRatio ratio={'2/1' as AspectRatioProps['ratio']}>미리보기</AspectRatio>))
    .toThrow('AspectRatio requires a ratio of 1/1, 4/3, 3/2, 16/9, or 3/4')
})

test.each(['ul', 'ol'] as const)('Grid keeps %s semantics and DOM order', (as) => {
  render(<Grid as={as} columns={3} gap="200"><li>첫째</li><li>둘째</li></Grid>)
  const list = screen.getByRole('list')
  expect(list.tagName.toLowerCase()).toBe(as)
  expect(list.getAttribute('data-columns')).toBe('3')
  expect(list.getAttribute('data-gap')).toBe('200')
  expect(within(list).getAllByRole('listitem').map((item) => item.textContent)).toEqual(['첫째', '둘째'])
})

test('Grid rejects unsupported column counts', () => {
  expect(() => render(<Grid columns={5 as GridProps['columns']}>항목</Grid>))
    .toThrow('Grid requires columns from 1 to 4')
})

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

test('Section uses its visible heading as the region name and preserves heading level', () => {
  render(<Section title="보고서" aria-label="별도 이름" level={4} description="공유 자료" action={<button>추가</button>}>본문</Section>)
  const region = screen.getByRole('region', { name: '보고서' })
  const heading = within(region).getByRole('heading', { name: '보고서', level: 4 })
  expect(region.tagName).toBe('SECTION')
  expect(region.getAttribute('aria-labelledby')).toBe(heading.id)
  expect(within(region).getByRole('button', { name: '추가' })).toBeTruthy()
  expect(within(region).getByText('공유 자료')).toBeTruthy()
})

test('Section accepts an aria-label when there is no heading', () => {
  render(<Section aria-label="보관함">본문</Section>)
  const region = screen.getByRole('region', { name: '보관함' })
  expect(within(region).queryByRole('heading')).toBeNull()
  expect(region.hasAttribute('aria-labelledby')).toBe(false)
})

test('Section rejects a missing accessible name', () => {
  expect(() => render(<Section title=" " aria-label=" ">본문</Section>))
    .toThrow('Section requires a visible title or aria-label')
})
