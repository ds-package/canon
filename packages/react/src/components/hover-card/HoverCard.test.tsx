import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import { HoverCard } from '../../index'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

function preview() {
  render(
    <>
      <HoverCard trigger={<a href="#report">보고서</a>}>
        <a href="#summary">요약</a>
      </HoverCard>
      <button>다음</button>
    </>,
  )
  return screen.getByRole('link', { name: '보고서' })
}

test('포커스에서 열리고 Tab으로 카드 안과 밖을 순서대로 이동한다', async () => {
  const user = userEvent.setup()
  const trigger = preview()
  expect(trigger.getAttribute('aria-expanded')).toBe('false')
  expect(screen.queryByRole('link', { name: '요약' })).toBeNull()

  await user.tab()
  expect(document.activeElement).toBe(trigger)
  const cardLink = await screen.findByRole('link', { name: '요약' })
  expect(trigger.getAttribute('aria-expanded')).toBe('true')
  expect(document.getElementById(trigger.getAttribute('aria-controls')!)?.contains(cardLink)).toBe(true)

  await user.tab()
  expect(document.activeElement).toBe(cardLink)
  await user.tab()
  expect(document.activeElement).toBe(screen.getByRole('button', { name: '다음' }))
  expect(screen.queryByRole('link', { name: '요약' })).toBeNull()
})

test('Escape로 닫으면 카드 내부 포커스를 트리거로 돌려준다', async () => {
  const user = userEvent.setup()
  const trigger = preview()
  await user.tab()
  const cardLink = await screen.findByRole('link', { name: '요약' })
  await user.tab()
  expect(document.activeElement).toBe(cardLink)
  await user.keyboard('{Escape}')
  expect(document.activeElement).toBe(trigger)
  expect(trigger.getAttribute('aria-expanded')).toBe('false')
  expect(trigger.getAttribute('aria-controls')).toBeNull()
  expect(screen.queryByRole('link', { name: '요약' })).toBeNull()
})

test('포인터가 트리거와 카드 사이를 건너는 동안 닫지 않는다', () => {
  vi.useFakeTimers()
  const trigger = preview()
  fireEvent.pointerOver(trigger, { pointerType: 'mouse' })
  expect(screen.queryByRole('link', { name: '요약' })).toBeNull()
  act(() => vi.advanceTimersByTime(1500))
  const link = screen.getByRole('link', { name: '요약' })
  fireEvent.pointerOut(trigger, { pointerType: 'mouse' })
  act(() => vi.advanceTimersByTime(400))
  fireEvent.pointerOver(link, { pointerType: 'mouse' })
  act(() => vi.advanceTimersByTime(500))
  expect(screen.getByRole('link', { name: '요약' })).toBe(link)
  fireEvent.pointerOut(link, { pointerType: 'mouse' })
  act(() => vi.advanceTimersByTime(500))
  expect(screen.queryByRole('link', { name: '요약' })).toBeNull()
})

test('포인터로 누를 때 포커스가 생겨도 열지 않는다', () => {
  const trigger = preview()
  fireEvent.pointerDown(trigger)
  act(() => trigger.focus())
  fireEvent.pointerUp(trigger)
  expect(screen.queryByRole('link', { name: '요약' })).toBeNull()
  expect(trigger.getAttribute('href')).toBe('#report')
})

test('주소 없는 트리거는 거부한다', () => {
  expect(() => render(<HoverCard trigger={<a>보고서</a>}>요약</HoverCard>))
    .toThrow('HoverCard requires a trigger with a non-empty href')
})

test('키보드로 열면 포커스 이동 뒤의 스크롤에도 유지한다', () => {
  const trigger = preview()
  act(() => trigger.focus())
  expect(trigger.getAttribute('aria-expanded')).toBe('true')
  fireEvent.scroll(document)
  fireEvent.scroll(document)
  expect(document.activeElement).toBe(trigger)
  expect(screen.getByRole('link', { name: '요약' })).toBeTruthy()
})

test('포인터로 열면 스크롤에 닫는다', () => {
  vi.useFakeTimers()
  const trigger = preview()
  fireEvent.pointerOver(trigger, { pointerType: 'mouse' })
  act(() => vi.advanceTimersByTime(1500))
  expect(trigger.getAttribute('aria-expanded')).toBe('true')
  fireEvent.scroll(document)
  expect(trigger.getAttribute('aria-expanded')).toBe('false')
})

test('클릭 포커스가 남아도 포인터로 연 카드는 포인터가 떠나면 닫는다', () => {
  vi.useFakeTimers()
  const trigger = preview()
  fireEvent.pointerDown(trigger)
  act(() => trigger.focus())
  fireEvent.pointerUp(trigger)
  fireEvent.pointerOver(trigger, { pointerType: 'mouse' })
  act(() => vi.advanceTimersByTime(1500))
  expect(screen.getByRole('link', { name: '요약' })).toBeTruthy()
  fireEvent.pointerOut(trigger, { pointerType: 'mouse' })
  act(() => vi.advanceTimersByTime(500))
  expect(document.activeElement).toBe(trigger)
  expect(screen.queryByRole('link', { name: '요약' })).toBeNull()
})

test('HTML 링크가 아닌 트리거는 거부한다', () => {
  expect(() => render(<HoverCard trigger={<button>보고서</button>}>요약</HoverCard>))
    .toThrow('HoverCard requires an HTML anchor trigger')
})
