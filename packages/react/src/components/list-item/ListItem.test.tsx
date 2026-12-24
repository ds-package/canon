import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'

import { List, ListItem } from '../../index'

afterEach(cleanup)

test('keeps native list structure and renders passive content in reading order', () => {
  render(
    <List>
      <ListItem>지난 보고서</ListItem>
      <ListItem description="공유 자료" leading={<span aria-hidden>문서</span>} trailing={<span>PDF</span>}>
        주간 보고서
      </ListItem>
    </List>,
  )

  const list = screen.getByRole('list')
  expect(list.tagName).toBe('UL')
  const items = within(list).getAllByRole('listitem')
  expect(items.map((item) => item.tagName)).toEqual(['LI', 'LI'])
  expect(items.map((item) => item.parentElement)).toEqual([list, list])
  expect(items[1].textContent).toBe('문서주간 보고서공유 자료PDF')
  expect(items[1].hasAttribute('tabindex')).toBe(false)
})

test('rejects a standalone item even inside a native ul', () => {
  expect(() => render(<ul><ListItem>보고서</ListItem></ul>))
    .toThrow('ListItem requires a List parent')
})

test('accepts fragments, components, arrays, and conditional items', () => {
  function ReportRow() {
    return <ListItem>컴포넌트</ListItem>
  }

  const showReport = true
  const hideReport = false
  render(
    <List>
      <><ListItem>Fragment</ListItem></>
      <ReportRow />
      {['배열 1', '배열 2'].map((name) => <ListItem key={name}>{name}</ListItem>)}
      {showReport && <ListItem>조건부</ListItem>}
      {hideReport && <ListItem>숨김</ListItem>}
    </List>,
  )

  const list = screen.getByRole('list')
  const items = within(list).getAllByRole('listitem')
  expect(items.map((item) => item.textContent)).toEqual(['Fragment', '컴포넌트', '배열 1', '배열 2', '조건부'])
  expect(items.every((item) => item.parentElement === list)).toBe(true)
})

test('rejects a nested item without an enclosing List', () => {
  expect(() => render(<List><ListItem trailing={<ListItem>상세</ListItem>}>보고서</ListItem></List>))
    .toThrow('ListItem requires a List parent')
})

test('rejects an item without meaningful primary text', () => {
  expect(() => render(<List><ListItem> </ListItem></List>))
    .toThrow('ListItem requires non-empty text children')
})
