import type { ReactNode } from 'react'

export interface TextProps {
  children: ReactNode
  as?: 'span' | 'p'
  size?: 13 | 14 | 16 | 18
  color?: 'default' | 'low'
  weight?: 'regular' | 'semibold'
}

/**
 * 본문을 Canon Body 스타일로 표시한다.
 *
 * <!-- canon:selection source=docs/components/text.md -->
 * ### 언제 쓰나
 * - 본문이나 보조 설명을 표시할 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 문서의 제목 계층을 표시할 때는 {@link Heading}을 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - `as="p"`에는 문단에 들어갈 내용을 넣는다.
 *
 * ### 예시
 * `<Text as="p" size={16}>새 보고서를 확인하세요.</Text>`
 */
export function Text({ children, as: Element = 'span', size = 16, color = 'default', weight = 'regular' }: TextProps) {
  return (
    <Element className="canon-text" data-color={color} data-size={size} data-weight={weight === 'semibold' ? weight : undefined}>
      {children}
    </Element>
  )
}
