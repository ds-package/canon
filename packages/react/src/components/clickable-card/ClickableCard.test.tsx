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

test('aria-label로 링크 및 버튼 카드의 이름을 짧게 지정할 수 있다', () => {
  render(
    <>
      <ClickableCard href="/reports" aria-label="보고서">보고서와 관련 일정 및 참고 자료</ClickableCard>
      <ClickableCard onPress={() => {}} aria-label="미리보기">미리보기 설명과 작성자 정보</ClickableCard>
    </>,
  )

  expect(screen.getByRole('link', { name: '보고서' })).toBeDefined()
  expect(screen.getByRole('button', { name: '미리보기' })).toBeDefined()
})

test('href와 onPress를 함께 지정하거나 모두 생략하면 오류를 낸다', () => {
  const contradictory = { href: '/reports', onPress: vi.fn() } as { href: string }
  const missing = {} as { href: string }

  expect(() => render(<ClickableCard {...contradictory}>보고서</ClickableCard>))
    .toThrow('ClickableCard requires either a non-empty href or onPress')
  expect(() => render(<ClickableCard {...missing}>보고서</ClickableCard>))
    .toThrow('ClickableCard requires either a non-empty href or onPress')
})
