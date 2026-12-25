import { act, cleanup, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, expect, test, vi } from 'vitest'
import { OverflowList } from '../../index'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

const items = ['First', 'Second', 'Third', 'Fourth'].map((id) => ({ id, children: <button>{id}</button> }))

test('shows all items on the server before measuring', () => {
  const html = renderToString(<OverflowList items={items} overflowLabel="{count} hidden items" />)
  expect(html).toContain('Fourth</button>')
  expect(html).not.toContain('data-overflow-hidden')
})

test('reserves disclosure space, hides trailing items and restores them on resize', () => {
  let width = 150
  let resize = () => {}
  vi.stubGlobal('ResizeObserver', class {
    constructor(callback: () => void) { resize = callback }
    observe() {}
    disconnect() {}
  })
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const measured = this.tagName === 'UL' ? width : this.hasAttribute('data-overflow-item') ? 35 : 20
    return new DOMRect(0, 0, measured, 20)
  })

  render(
    <OverflowList
      items={items}
      overflowLabel="{count} hidden items"
      renderOverflow={(hidden, count) => <button>More ({count}): {hidden.map(({ id }) => id).join(', ')}</button>}
    />,
  )
  expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual(['First', 'Second', 'Third', 'Fourth'])

  width = 110
  act(resize)
  expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual(['First', 'Second', 'More (2): Third, Fourth'])
  expect(screen.getByRole('status').textContent).toBe('2 hidden items')
  expect(screen.getByText('Fourth').closest('[inert]')).not.toBeNull()

  width = 150
  act(resize)
  expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual(['First', 'Second', 'Third', 'Fourth'])
  expect(screen.getByRole('status').textContent).toBe('')
})

test('rejects a missing count placeholder', () => {
  expect(() => render(<OverflowList items={items} overflowLabel="Hidden items" />))
    .toThrow('OverflowList requires overflowLabel containing {count}')
})

test('rejects empty or duplicate item ids', () => {
  for (const invalid of [[{ id: ' ', children: 'Blank' }], [items[0], items[0]]]) {
    expect(() => render(<OverflowList items={invalid} overflowLabel="{count} hidden" />))
      .toThrow('OverflowList requires unique non-empty item ids')
  }
})
