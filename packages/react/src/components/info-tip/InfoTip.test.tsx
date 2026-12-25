import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test } from 'vitest'
import { InfoTip } from '../../index'

afterEach(cleanup)

test('이름이 있는 버튼에서 Enter를 누르면 연결된 설명이 열리고 Escape로 닫힌다', async () => {
  const user = userEvent.setup()
  render(<><InfoTip aria-label="보관 기간 안내">파일을 30일 동안 보관합니다.</InfoTip><button>다음</button></>)
  const button = screen.getByRole('button', { name: '보관 기간 안내' })
  expect(button.getAttribute('aria-expanded')).toBe('false')

  await user.tab()
  await user.keyboard('{Enter}')
  const dialog = await screen.findByRole('dialog', { name: '보관 기간 안내' })
  expect(dialog.textContent).toContain('파일을 30일 동안 보관합니다.')
  expect(button.getAttribute('aria-controls')).toBe(dialog.id)
  expect(button.getAttribute('aria-expanded')).toBe('true')

  await user.keyboard('{Escape}')
  await waitFor(() => expect(document.activeElement).toBe(button))
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(button.getAttribute('aria-expanded')).toBe('false')
  await user.tab()
  expect(document.activeElement).toBe(screen.getByRole('button', { name: '다음' }))
  await user.tab({ shift: true })
  expect(document.activeElement).toBe(button)
  expect(screen.queryByRole('dialog')).toBeNull()
})

test('터치 입력으로 설명을 연다', async () => {
  const user = userEvent.setup()
  render(<InfoTip aria-label="보관 기간 안내">30일</InfoTip>)
  const button = screen.getByRole('button', { name: '보관 기간 안내' })
  await user.pointer([{ keys: '[TouchA>]', target: button }, { keys: '[/TouchA]', target: button }])
  expect(await screen.findByRole('dialog', { name: '보관 기간 안내' })).toBeDefined()
})

test('버튼 이름이 비어 있으면 오류를 낸다', () => {
  expect(() => render(<InfoTip aria-label=" ">설명</InfoTip>))
    .toThrow('InfoTip requires a non-empty aria-label')
})

test('Tab으로 정보 버튼을 지나 다음 요소로 이동할 수 있다', async () => {
  const user = userEvent.setup()
  render(<><button>이전</button><InfoTip aria-label="보관 기간 안내">30일</InfoTip><button>다음</button></>)

  await user.tab()
  expect(document.activeElement).toBe(screen.getByRole('button', { name: '이전' }))
  await user.tab()
  expect(document.activeElement).toBe(screen.getByRole('button', { name: '보관 기간 안내' }))
  expect(screen.queryByRole('dialog')).toBeNull()
  await user.tab()
  expect(document.activeElement).toBe(screen.getByRole('button', { name: '다음' }))
})

test('설명이 비어 있으면 오류를 낸다', () => {
  expect(() => render(<InfoTip aria-label="보관 기간 안내"> </InfoTip>))
    .toThrow('InfoTip requires non-empty text children')
})
