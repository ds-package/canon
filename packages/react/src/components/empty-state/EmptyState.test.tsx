import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'

import { Button, EmptyState } from '../../index'

afterEach(cleanup)

test('uses the requested heading level and leaves the action accessible', () => {
  render(
    <EmptyState title="아직 보고서가 없어요" level={3} description="첫 보고서를 만들어 보세요.">
      <Button>보고서 만들기</Button>
    </EmptyState>,
  )
  expect(screen.getByRole('heading', { level: 3, name: '아직 보고서가 없어요' })).toBeTruthy()
  expect(screen.getByRole('paragraph').textContent).toBe('첫 보고서를 만들어 보세요.')
  expect(screen.getByRole('button', { name: '보고서 만들기' })).toBeTruthy()
})

test('rejects a blank title', () => {
  expect(() => render(<EmptyState title=" " level={2} />)).toThrow('EmptyState requires a non-empty title')
})
