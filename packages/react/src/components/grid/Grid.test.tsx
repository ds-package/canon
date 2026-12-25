import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'

import { Grid, type GridProps } from '../../index'

afterEach(cleanup)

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
