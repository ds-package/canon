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

  width = 130
  act(resize)
  expect(screen.getByText('1 hidden items')).toBeTruthy()
  screen.getByRole('button', { name: 'Third' }).focus()

  width = 110
  act(resize)
  expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual(['First', 'Second', 'More (2): Third, Fourth'])
  expect(screen.getByText('2 hidden items').closest('li')?.textContent).toContain('More (2)')
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'More (2): Third, Fourth' }))
  expect(screen.getByText('Fourth').closest('[inert]')).not.toBeNull()

  width = 150
  act(resize)
  expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual(['First', 'Second', 'Third', 'Fourth'])
  expect(screen.queryByText('2 hidden items')).toBeNull()
})

test('updates the default count when item ids change and disconnects observers', () => {
  const observe = vi.fn()
  const disconnect = vi.fn()
  vi.stubGlobal('ResizeObserver', class {
    observe = observe
    disconnect = disconnect
  })
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    return new DOMRect(0, 0, this.tagName === 'UL' ? 127 : this.hasAttribute('data-overflow-item') ? 35 : 20, 20)
  })

  const view = render(<OverflowList items={items.slice(0, 2)} overflowLabel="{count} hidden items" />)
  expect(screen.queryByText(/hidden items/)).toBeNull()
  expect(observe).toHaveBeenCalledTimes(3)

  view.rerender(<OverflowList items={items.slice(0, 2)} overflowLabel="{count} hidden items" />)
  expect(disconnect).not.toHaveBeenCalled()

  screen.getByRole('list').style.columnGap = '5px'
  view.rerender(<OverflowList items={items} overflowLabel="{count} hidden items" />)
  const count = screen.getByText('+2')
  expect(count.getAttribute('aria-hidden')).toBe('true')
  expect(count.parentElement).toBe(screen.getByText('2 hidden items').closest('li'))
  expect(disconnect).toHaveBeenCalledTimes(1)
  expect(observe).toHaveBeenCalledTimes(8)
  view.unmount()
  expect(disconnect).toHaveBeenCalledTimes(2)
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
