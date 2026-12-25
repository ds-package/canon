import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'

import { Section } from '../../index'

afterEach(cleanup)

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
  render(<Section level={2} aria-label="보관함">본문</Section>)
  const region = screen.getByRole('region', { name: '보관함' })
  expect(within(region).queryByRole('heading')).toBeNull()
  expect(region.hasAttribute('aria-labelledby')).toBe(false)
})

test('Section rejects a missing accessible name', () => {
  expect(() => render(<Section title=" " level={2} aria-label=" ">본문</Section>))
    .toThrow('Section requires a visible title or aria-label')
})
