import type { ReactNode } from 'react'

export interface HeadingProps {
  children: ReactNode
  level: 1 | 2 | 3 | 4 | 5 | 6
  size: 20 | 24 | 30 | 36
  id?: string
}

/**
 * 문서의 제목 구조를 Canon Heading 스타일로 표시한다.
 *
 * <!-- canon:selection source=docs/components/heading.md -->
 * ### 언제 쓰나
 * - 페이지나 섹션의 제목을 표시할 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 문서의 제목 계층에 속하지 않는 본문은 {@link Text}를 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - `level`은 문서의 제목 계층에 맞춰 정한다.
 *
 * ### 예시
 * `<Heading level={2} size={30}>최근 보고서</Heading>`
 */
export function Heading({ children, level, size, id }: HeadingProps) {
  if (!Number.isInteger(level) || level < 1 || level > 6) {
    throw new Error('Heading requires a level from 1 to 6')
  }

  if (size !== 20 && size !== 24 && size !== 30 && size !== 36) {
    throw new Error('Heading requires a size of 20, 24, 30, or 36')
  }

  const Element = `h${level}` as const
  return (
    <Element className="canon-heading" id={id} data-size={size}>
      {children}
    </Element>
  )
}
