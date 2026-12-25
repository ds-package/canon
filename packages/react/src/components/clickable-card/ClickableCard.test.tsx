import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import { ClickableCard } from '../../index'

afterEach(cleanup)

test('링크 카드는 Enter로 이동하고 Space로 이동하지 않는다', async () => {
  const user = userEvent.setup()
  render(<ClickableCard href="#reports">보고서 보기</ClickableCard>)
  const link = screen.getByRole('link', { name: '보고서 보기' })
  const activate = vi.fn((event: Event) => event.preventDefault())
  link.addEventListener('click', activate)

  await user.tab()
  expect(document.activeElement).toBe(link)
  expect(link.hasAttribute('data-focus-visible')).toBe(true)
  expect(link.getAttribute('href')).toBe('#reports')
  await user.keyboard(' ')
  expect(activate).not.toHaveBeenCalled()
  await user.keyboard('{Enter}')
  expect(activate).toHaveBeenCalledOnce()
})

test('버튼 카드는 Enter와 Space로 동작을 실행한다', async () => {
  const user = userEvent.setup()
  const press = vi.fn()
  render(<ClickableCard onPress={press}>미리보기</ClickableCard>)
  const button = screen.getByRole('button', { name: '미리보기' })

  await user.tab()
  expect(document.activeElement).toBe(button)
  expect(button.hasAttribute('data-focus-visible')).toBe(true)
  await user.keyboard('{Enter} ')
  expect(press).toHaveBeenCalledTimes(2)
})

test('비활성 카드는 이동하거나 동작을 실행하지 않는다', async () => {
  const user = userEvent.setup()
  const press = vi.fn()
  render(
    <>
      <ClickableCard href="#reports" disabled>보고서</ClickableCard>
      <ClickableCard onPress={press} disabled>미리보기</ClickableCard>
    </>,
  )
  const link = screen.getByRole('link', { name: '보고서' })
  expect(link.getAttribute('aria-disabled')).toBe('true')
  expect(link.hasAttribute('href')).toBe(false)
  await user.click(link)
  await user.click(screen.getByRole('button', { name: '미리보기' }))
  expect(press).not.toHaveBeenCalled()
  expect(window.location.hash).toBe('')
})

test('목적지가 빈 문자열이면 오류를 낸다', () => {
  expect(() => render(<ClickableCard href=" ">보고서</ClickableCard>))
    .toThrow('ClickableCard requires either a non-empty href or onPress')
})
