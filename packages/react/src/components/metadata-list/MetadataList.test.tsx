import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { MetadataList, MetadataListItem, type MetadataListProps } from '../../index'

afterEach(cleanup)

test('이름과 값을 dl 안에서 대응시킨다', () => {
  const { container } = render(
    <MetadataList direction="horizontal" gap="200">
      <MetadataListItem label="형식">PDF</MetadataListItem>
      <MetadataListItem label="언어">한국어</MetadataListItem>
    </MetadataList>,
  )
  const terms = screen.getAllByRole('term')
  const definitions = screen.getAllByRole('definition')
  expect(container.firstElementChild?.tagName).toBe('DL')
  expect(terms.map((term) => term.textContent)).toEqual(['형식', '언어'])
  expect(definitions.map((definition) => definition.textContent)).toEqual(['PDF', '한국어'])
  expect(terms.map((term) => term.nextElementSibling)).toEqual(definitions)
})

test('목록 밖의 항목과 비어 있는 이름을 거부한다', () => {
  expect(() => render(<MetadataListItem label="형식">PDF</MetadataListItem>))
    .toThrow('MetadataListItem requires a MetadataList parent')
  expect(() => render(<MetadataList><MetadataListItem label="">PDF</MetadataListItem></MetadataList>))
    .toThrow('MetadataListItem requires a non-empty label')
})

test.each([
  [{ direction: 'row' }, 'MetadataList requires a vertical or horizontal direction'],
  [{ gap: '99' }, 'MetadataList requires a Stack gap'],
])('정해진 계약을 벗어난 속성을 거부한다', (props, message) => {
  expect(() => render(<MetadataList {...props as MetadataListProps}>내용</MetadataList>)).toThrow(message)
})
