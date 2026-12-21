import { useState } from 'react'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'

import { BottomSheet, type BottomSheetProps } from '../../index'

afterEach(cleanup)

// jsdom에는 Web Animations가 없어 움직임 없이 바로 끝난다. 내려가는 움직임 뒤에 부르는 순서만 확인한다.
function Sheet(props: Partial<BottomSheetProps> & { onOpenChange?: (open: boolean) => void }) {
  const [open, setOpen] = useState(true)
  return (
    <BottomSheet title="새 기록" {...props} open={open} onOpenChange={(next) => { props.onOpenChange?.(next); setOpen(next) }}>
      {props.children ?? <p>내용</p>}
    </BottomSheet>
  )
}

test('opens as a dialog named by its title', () => {
  render(<Sheet />)

  expect(screen.getByRole('dialog', { name: '새 기록' })).toBeTruthy()
  expect(screen.getByText('내용')).toBeTruthy()
})

test('renders nothing while closed', () => {
  render(<BottomSheet open={false} onOpenChange={() => {}} title="새 기록">내용</BottomSheet>)

  expect(screen.queryByRole('dialog')).toBeNull()
})

test('closes through the close button and Escape', async () => {
  const user = userEvent.setup()
  const onOpenChange = vi.fn()
  const { unmount } = render(<Sheet onOpenChange={onOpenChange} />)

  await user.click(screen.getByRole('button', { name: '닫기' }))
  expect(onOpenChange).toHaveBeenLastCalledWith(false)
  expect(screen.queryByRole('dialog')).toBeNull()
  unmount()

  render(<Sheet onOpenChange={onOpenChange} />)
  await user.keyboard('{Escape}')
  expect(onOpenChange).toHaveBeenCalledTimes(2)
  expect(screen.queryByRole('dialog')).toBeNull()
})

test('runs the done action and then closes', async () => {
  const user = userEvent.setup()
  const calls: string[] = []
  render(<Sheet done={{ label: '저장', onPress: () => calls.push('done') }} onOpenChange={(open) => calls.push(`open:${open}`)} />)

  await user.click(screen.getByRole('button', { name: '저장' }))

  expect(calls).toEqual(['done', 'open:false'])
  expect(screen.queryByRole('dialog')).toBeNull()
})

test('stays open when the done action asks to stay, and does not run while disabled', async () => {
  const user = userEvent.setup()
  const onPress = vi.fn()
  const { rerender } = render(<Sheet done={{ label: '다음', onPress, stay: true }} />)

  await user.click(screen.getByRole('button', { name: '다음' }))
  expect(onPress).toHaveBeenCalledTimes(1)
  expect(screen.getByRole('dialog')).toBeTruthy()

  rerender(<Sheet done={{ label: '다음', onPress, stay: true, disabled: true }} />)
  await user.click(screen.getByRole('button', { name: '다음' }))
  expect(onPress).toHaveBeenCalledTimes(1)
})

test('lets inner content send the sheet away before running its own step', async () => {
  const user = userEvent.setup()
  const then = vi.fn()
  render(<Sheet>{(leave) => <button type="button" onClick={() => leave(then)}>고르기</button>}</Sheet>)

  await user.click(screen.getByRole('button', { name: '고르기' }))

  expect(then).toHaveBeenCalledTimes(1)
})

test('keeps the footer outside the scrolling body', () => {
  render(<Sheet footer={<button type="button">보내기</button>} />)
  const send = screen.getByRole('button', { name: '보내기' })

  expect(send.closest('.canon-bottom-sheet-body')).toBeNull()
  expect(screen.getByText('내용').closest('.canon-bottom-sheet-body')).toBeTruthy()
})

test('has no height control without two or more detents', () => {
  render(<Sheet detents={['large']} />)

  expect(screen.queryByRole('button', { name: /시트/ })).toBeNull()
})

test('steps through the detents from the grabber button', async () => {
  const user = userEvent.setup()
  const onDetentChange = vi.fn()
  render(<Sheet detents={['medium', 'large']} onDetentChange={onDetentChange} />)

  await user.click(screen.getByRole('button', { name: '시트 키우기' }))
  expect(onDetentChange).toHaveBeenLastCalledWith('large')

  await user.click(screen.getByRole('button', { name: '시트 줄이기' }))
  expect(onDetentChange).toHaveBeenLastCalledWith('medium')
})

test('opens at the default detent', () => {
  render(<Sheet detents={['medium', 'large']} defaultDetent="large" />)

  expect(screen.getByRole('button', { name: '시트 줄이기' })).toBeTruthy()
})

test('rejects an empty title and a default detent outside its detents', () => {
  expect(() => render(<BottomSheet open onOpenChange={() => {}} title=" ">내용</BottomSheet>)).toThrow('BottomSheet requires a title')
  expect(() => render(<BottomSheet open onOpenChange={() => {}} title="새 기록" detents={['medium']} defaultDetent="large">내용</BottomSheet>)).toThrow('defaultDetent must be one of its detents')
})
