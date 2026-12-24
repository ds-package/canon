import type { ReactNode } from 'react'

export interface CardProps {
  children: ReactNode
  variant?: 'default' | 'tinted'
}

/**
 * 관련 콘텐츠를 하나의 표면에 묶는다.
 *
 * <!-- canon:selection source=docs/components/card.md -->
 * ### 언제 쓰나
 * - 요약이나 관련 자료처럼 함께 읽을 내용을 한 단위로 묶을 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 표면 없이 요소 간격만 정할 때는 {@link Stack}을 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 안쪽 여백에는 `spacing/200`을 적용한다.
 *
 * ### 예시
 * `<Card variant="tinted">주간 보고서 요약</Card>`
 */
export function Card({ children, variant = 'default' }: CardProps) {
  if (variant !== 'default' && variant !== 'tinted') {
    throw new Error('Card requires a default or tinted variant')
  }

  return <div className="canon-card" data-variant={variant}>{children}</div>
}
