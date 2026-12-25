import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { Thumbnail, type ThumbnailProps } from '../../index'

afterEach(cleanup)

test('이미지에 대체 텍스트를 연결하고 장식용 이미지는 숨긴다', () => {
  const { container, rerender } = render(<Thumbnail src="/cover.jpg" alt="보고서 표지" />)
  expect(screen.getByRole('img', { name: '보고서 표지' }).getAttribute('alt')).toBe('보고서 표지')
  rerender(<Thumbnail src="/cover.jpg" alt="" fallback="미리 보기 없음" />)
  expect(screen.queryByRole('img')).toBeNull()
  const decorativeImage = container.querySelector('img')!
  expect(decorativeImage.getAttribute('alt')).toBe('')
  fireEvent.error(decorativeImage)
  expect(screen.getByText('미리 보기 없음').closest('[aria-hidden="true"]')).not.toBeNull()
})

test('실패하거나 주소가 없으면 대체 내용을 표시한다', () => {
  const { rerender } = render(<Thumbnail src="/missing.jpg" alt="표지" fallback="미리 보기 없음" />)
  fireEvent.error(screen.getByRole('img', { name: '표지' }))
  expect(screen.queryByRole('img')).toBeNull()
  expect(screen.getByText('미리 보기 없음').closest('[aria-hidden]')).toBeNull()
  rerender(<Thumbnail src="/cover.jpg" alt="표지" />)
  expect(screen.getByRole('img', { name: '표지' })).toBeTruthy()
  rerender(<Thumbnail alt="표지" />)
  const hiddenAlt = screen.getByText('표지')
  expect(hiddenAlt.className).toBe('canon-visually-hidden')
  expect(hiddenAlt.closest('[aria-hidden]')).toBeNull()
  rerender(<Thumbnail src="/missing.jpg" alt="표지" />)
  fireEvent.error(screen.getByRole('img', { name: '표지' }))
  expect(screen.getByText('표지').className).toBe('canon-visually-hidden')
})

test.each([
  [{ alt: undefined }, 'Thumbnail requires alt text or an empty alt for decoration'],
  [{ src: '' }, 'Thumbnail requires a non-empty src when provided'],
  [{ size: 'xl' }, 'Thumbnail requires an sm, md, or lg size'],
  [{ ratio: '3/2' }, 'Thumbnail requires a ratio of 1/1, 4/3, or 16/9'],
])('정해진 계약을 벗어난 속성을 거부한다', (props, message) => {
  expect(() => render(<Thumbnail {...{ alt: '표지', ...props } as ThumbnailProps} />)).toThrow(message)
})
