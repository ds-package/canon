import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import { SelectableCard, SelectableCardGroup } from '../../index'

afterEach(cleanup)

test('단독 카드를 Space로 선택하고 표시 기호를 보여 준다', async () => {
  const user = userEvent.setup()
  const change = vi.fn()
  render(<SelectableCard onCheckedChange={change}>완료 알림</SelectableCard>)
  const card = screen.getByRole<HTMLInputElement>('checkbox', { name: '완료 알림' })
  const indicator = card.closest('label')?.querySelector('.canon-selectable-card-indicator')

  expect(card.checked).toBe(false)
  expect(indicator?.childElementCount).toBe(0)
  await user.tab()
  await user.keyboard(' ')
  expect(card.checked).toBe(true)
  expect(indicator?.querySelector('svg')).not.toBeNull()
  expect(change).toHaveBeenCalledWith(true)
  await user.keyboard(' ')
  expect(card.checked).toBe(false)
  expect(indicator?.childElementCount).toBe(0)
  expect(change).toHaveBeenCalledWith(false)
})

test('비활성 단독 카드는 선택을 바꾸지 않는다', async () => {
  const user = userEvent.setup()
  const change = vi.fn()
  render(<SelectableCard disabled defaultChecked onCheckedChange={change}>완료 알림</SelectableCard>)
  const card = screen.getByRole<HTMLInputElement>('checkbox', { name: '완료 알림' })
  await user.click(card)
  expect(card.disabled).toBe(true)
  expect(card.checked).toBe(true)
  expect(change).not.toHaveBeenCalled()
})

test('단일 선택은 Tab 정지점 하나와 방향키 이동을 제공한다', async () => {
  const user = userEvent.setup()
  const change = vi.fn()
  render(
    <>
      <button>이전</button>
      <SelectableCardGroup selectionMode="single" aria-label="요금제" defaultValue="basic" onValueChange={change}>
        <SelectableCard value="basic">기본</SelectableCard>
        <SelectableCard value="closed" disabled>신청 마감</SelectableCard>
        <SelectableCard value="team">팀</SelectableCard>
      </SelectableCardGroup>
      <button>다음</button>
    </>,
  )
  const group = screen.getByRole('radiogroup', { name: '요금제' })
  const basic = within(group).getByRole<HTMLInputElement>('radio', { name: '기본' })
  const team = within(group).getByRole<HTMLInputElement>('radio', { name: '팀' })
  await user.tab()
  await user.tab()
  expect(document.activeElement).toBe(basic)
  await user.keyboard('{ArrowDown}')
  expect(document.activeElement).toBe(team)
  expect(team.checked).toBe(true)
  expect(basic.checked).toBe(false)
  expect(change).toHaveBeenCalledWith('team')
  await user.tab()
  expect(document.activeElement).toBe(screen.getByRole('button', { name: '다음' }))
})

test('다중 선택은 활성 카드를 Tab 순서에 두고 독립적으로 선택한다', async () => {
  const user = userEvent.setup()
  const change = vi.fn()
  render(
    <>
      <span id="topics">관심 주제</span>
      <SelectableCardGroup selectionMode="multiple" aria-labelledby="topics" defaultValue={['design']} onValueChange={change}>
        <SelectableCard value="design">디자인</SelectableCard>
        <SelectableCard value="engineering" disabled>개발</SelectableCard>
        <SelectableCard value="research">리서치</SelectableCard>
      </SelectableCardGroup>
    </>,
  )
  const group = screen.getByRole('group', { name: '관심 주제' })
  const design = within(group).getByRole<HTMLInputElement>('checkbox', { name: '디자인' })
  const research = within(group).getByRole<HTMLInputElement>('checkbox', { name: '리서치' })
  await user.tab()
  expect(document.activeElement).toBe(design)
  await user.tab()
  expect(document.activeElement).toBe(research)
  await user.keyboard(' ')
  expect(design.checked).toBe(true)
  expect(research.checked).toBe(true)
  expect(change).toHaveBeenCalledWith(['design', 'research'])
})

test('묶음 이름과 카드 value가 없거나 카드 상태를 직접 지정하면 오류를 낸다', () => {
  expect(() => render(<SelectableCardGroup selectionMode="single" aria-label=" "><SelectableCard value="one">하나</SelectableCard></SelectableCardGroup>))
    .toThrow('SelectableCardGroup requires aria-label or aria-labelledby')
  expect(() => render(<SelectableCardGroup selectionMode="single" aria-label="옵션"><SelectableCard>하나</SelectableCard></SelectableCardGroup>))
    .toThrow('SelectableCard in SelectableCardGroup requires a non-empty value')
  const contradictory = { value: 'one', defaultChecked: true } as unknown as { value: string }
  expect(() => render(<SelectableCardGroup selectionMode="multiple" aria-label="옵션"><SelectableCard {...contradictory}>하나</SelectableCard></SelectableCardGroup>))
    .toThrow('SelectableCard in SelectableCardGroup cannot set checked, defaultChecked, or onCheckedChange')
})
