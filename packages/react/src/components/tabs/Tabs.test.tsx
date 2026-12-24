import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'

import { Tab, TabList, TabPanel, Tabs } from '../../index'

afterEach(cleanup)

const panels = (
  <>
    <TabList aria-label="Project">
      <Tab id="summary">Summary</Tab>
      <Tab id="reports" disabled>Reports</Tab>
      <Tab id="history">History</Tab>
    </TabList>
    <TabPanel id="summary">Project summary</TabPanel>
    <TabPanel id="reports">Project reports</TabPanel>
    <TabPanel id="history">Project history</TabPanel>
  </>
)

test('links every tab to its panel and automatically selects during keyboard navigation', async () => {
  const user = userEvent.setup()
  render(<Tabs>{panels}</Tabs>)

  expect(screen.getByRole('tablist', { name: 'Project' })).toBeTruthy()
  const [summary, reports, history] = screen.getAllByRole('tab')
  for (const tab of [summary, reports, history]) {
    const panel = document.getElementById(tab.getAttribute('aria-controls')!)
    expect(panel?.getAttribute('aria-labelledby')).toBe(tab.id)
  }
  expect(reports.getAttribute('aria-disabled')).toBe('true')
  expect(reports.tabIndex).toBe(-1)
  expect(screen.getByRole('tabpanel', { name: 'Summary' }).textContent).toBe('Project summary')

  await user.tab()
  expect(document.activeElement).toBe(summary)
  await user.keyboard('{ArrowRight}')
  expect(document.activeElement).toBe(history)
  expect(history.getAttribute('aria-selected')).toBe('true')
  expect(history.tabIndex).toBe(0)
  expect(summary.tabIndex).toBe(-1)
  expect(summary.getAttribute('aria-selected')).toBe('false')
  expect(screen.getByRole('tabpanel', { name: 'History' }).textContent).toBe('Project history')
  expect(screen.getAllByRole('tabpanel')).toHaveLength(1)
  await user.keyboard('{ArrowLeft}')
  expect(document.activeElement).toBe(summary)
  await user.keyboard('{End}')
  expect(document.activeElement).toBe(history)
  expect(screen.getByRole('tab', { selected: true })).toBe(history)
  await user.keyboard('{Home}')
  expect(document.activeElement).toBe(summary)
  expect(screen.getByRole('tab', { selected: true })).toBe(summary)
  await user.tab()
  expect(document.activeElement).toBe(screen.getByRole('tabpanel', { name: 'Summary' }))
})

test.each([
  [<TabList><Tab id="summary">Summary</Tab></TabList>, 'Tab "summary" requires a matching TabPanel'],
  [<><TabList><Tab id="summary">Summary</Tab></TabList><TabPanel id="summary">Summary</TabPanel><TabPanel id="history">History</TabPanel></>, 'TabPanel "history" requires a matching Tab'],
  [<><TabList><Tab id="summary">Summary</Tab><Tab id="summary">Duplicate</Tab></TabList><TabPanel id="summary">Summary</TabPanel></>, 'Tab ids must be unique'],
  [<><TabList><Tab id="summary">Summary</Tab></TabList><TabPanel id="summary">Summary</TabPanel><TabPanel id="summary">Duplicate</TabPanel></>, 'TabPanel ids must be unique'],
])('rejects mismatched compositions with %s', (children, message) => {
  expect(() => render(<Tabs>{children}</Tabs>)).toThrow(message)
})

test.each(['sm', 'md', 'lg'] as const)('sets the %s size on the tabs group', (size) => {
  render(<Tabs size={size}>{panels}</Tabs>)
  expect(screen.getByRole('tablist').closest('.canon-tabs')?.getAttribute('data-size')).toBe(size)
})

test('reports a controlled value and leaves the active panel to the caller', async () => {
  const user = userEvent.setup()
  const onValueChange = vi.fn()
  const { rerender } = render(<Tabs value="summary" onValueChange={onValueChange}>{panels}</Tabs>)
  await user.click(screen.getByRole('tab', { name: 'History' }))
  expect(onValueChange).toHaveBeenCalledWith('history')
  expect(screen.getByRole('tabpanel', { name: 'Summary' })).toBeTruthy()
  rerender(<Tabs value="history" onValueChange={onValueChange}>{panels}</Tabs>)
  expect(screen.getByRole('tabpanel', { name: 'History' })).toBeTruthy()
})
