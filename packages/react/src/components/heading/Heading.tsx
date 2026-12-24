import type { ReactNode } from 'react'

export interface HeadingProps {
  children: ReactNode
  level: 1 | 2 | 3 | 4 | 5 | 6
  size?: 20 | 24 | 30 | 36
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
export function Heading({ children, level, size = 24 }: HeadingProps) {
  const Element = `h${level}` as const
  const token = `--typography-heading-${size}`
  return (
    <Element className="canon-heading" style={{
      fontFamily: `var(${token}-font-family)`,
      fontSize: `var(${token}-font-size)`,
      fontWeight: `var(${token}-font-weight)`,
      letterSpacing: `var(${token}-letter-spacing)`,
      lineHeight: `var(${token}-line-height)`,
    }}>
      {children}
    </Element>
  )
}
