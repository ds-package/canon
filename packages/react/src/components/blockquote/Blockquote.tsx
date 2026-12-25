import type { ReactNode } from 'react'

export interface BlockquoteProps {
  children: ReactNode
  source?: string
}

/**
 * 인용문과 출처를 한 묶음으로 표시한다.
 *
 * <!-- canon:selection source=docs/components/blockquote.md -->
 * ### 언제 쓰나
 * - 다른 글이나 발언에서 가져온 내용을 인용할 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 직접 작성한 본문이나 보조 설명에는 {@link Text}를 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 인용문은 문단처럼 블록 콘텐츠로 구성한다.
 * ### 예시
 * `<Blockquote source="제품 인터뷰"><p>한눈에 진행 상태를 알고 싶어요.</p></Blockquote>`
 */
export function Blockquote({ children, source }: BlockquoteProps) {
  if (source !== undefined && (typeof source !== 'string' || !source.trim())) {
    throw new Error('Blockquote requires a non-empty source when provided')
  }

  if (source === undefined) {
    return <blockquote className="canon-blockquote">{children}</blockquote>
  }

  return (
    <figure className="canon-blockquote">
      <blockquote className="canon-blockquote-content">{children}</blockquote>
      <figcaption className="canon-blockquote-source">{source}</figcaption>
    </figure>
  )
}
