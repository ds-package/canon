import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'

import { Code } from '../../index'

afterEach(cleanup)

test('renders a native code element inside a sentence', () => {
  render(<p><Code>pnpm check</Code>를 실행하세요.</p>)
  expect(screen.getByText('pnpm check').tagName).toBe('CODE')
})
