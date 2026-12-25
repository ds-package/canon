import type { ReactNode } from 'react'

const ratios = ['1/1', '4/3', '3/2', '16/9', '3/4'] as const

export interface AspectRatioProps {
  children: ReactNode
  ratio?: (typeof ratios)[number]
}

/**
 * 콘텐츠를 지정한 가로세로 비율 안에 표시한다.
 *
 * <!-- canon:selection source=docs/components/aspect-ratio.md -->
 * ### 언제 쓰나
 * - 이미지나 영상의 표시 영역 또는 미디어 자리 표시의 비율을 고정할 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 관련 콘텐츠를 하나의 표면으로 묶을 때는 {@link Card}를 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 비율은 지원 목록에서 고른다.
 *
 * ### 예시
 * `<AspectRatio ratio="16/9"><img src="/cover.jpg" alt="표지" /></AspectRatio>`
 */
export function AspectRatio({ children, ratio = '1/1' }: AspectRatioProps) {
  if (!ratios.includes(ratio)) {
    throw new Error('AspectRatio requires a ratio of 1/1, 4/3, 3/2, 16/9, or 3/4')
  }

  return (
    <div className="canon-aspect-ratio" data-ratio={ratio}>
      <div className="canon-aspect-ratio-content">{children}</div>
    </div>
  )
}
