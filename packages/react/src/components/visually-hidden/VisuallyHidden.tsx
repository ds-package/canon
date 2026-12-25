import type { ReactNode } from 'react'

export interface VisuallyHiddenProps {
  children: ReactNode
}

/**
 * 화면 배치에서 텍스트를 숨기고 보조 기술에 남긴다.
 *
 * <!-- canon:selection source=docs/components/visually-hidden.md -->
 * ### 언제 쓰나
 * - 보이는 숫자나 기호만으로 뜻을 알기 어려울 때 보조 기술에 설명을 덧붙입니다.
 *
 * ### 쓰지 않는 경우
 * - 모든 사용자에게 필요한 설명은 {@link Text}로 표시합니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 포커스를 받을 수 있는 요소를 넣지 않는다.
 *
 * ### 예시
 * `<VisuallyHidden>새 창에서 열림</VisuallyHidden>`
 */
export function VisuallyHidden({ children }: VisuallyHiddenProps) {
  return <span className="canon-visually-hidden">{children}</span>
}
