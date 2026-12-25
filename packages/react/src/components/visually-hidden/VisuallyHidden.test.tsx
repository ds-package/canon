import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { VisuallyHidden } from '../../index'

afterEach(cleanup)

test('contributes to the accessible name', () => {
  render(<button>결제 내역{' '}<VisuallyHidden>보기</VisuallyHidden></button>)
  expect(screen.getByRole('button', { name: '결제 내역 보기' })).toBeTruthy()
})
