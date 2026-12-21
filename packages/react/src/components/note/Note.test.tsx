import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'

import { Note } from '../../index'

afterEach(cleanup)

test('renders the title as a heading and each line as a list item', () => {
  render(<Note title="3월 4일" lines={['점심에 산책을 했다.', '저녁은 집에서 먹었다.']} />)

  expect(screen.getByRole('heading', { level: 3, name: '3월 4일' })).toBeTruthy()
  expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual(['점심에 산책을 했다.', '저녁은 집에서 먹었다.'])
})

test('keeps repeated lines as separate items', () => {
  render(<Note title="메모" lines={['다시', '다시']} />)

  expect(screen.getAllByRole('listitem')).toHaveLength(2)
})

test('places its children after the lines', () => {
  render(<Note title="메모" lines={['한 줄']}><button type="button">고치기</button></Note>)

  const article = screen.getByRole('article')
  expect(article.lastElementChild?.contains(screen.getByRole('button', { name: '고치기' }))).toBe(true)
})

test('rejects an empty title', () => {
  expect(() => render(<Note title="" lines={[]} />)).toThrow('Note requires a title')
})
