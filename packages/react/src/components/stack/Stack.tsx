import type { ReactNode } from 'react'

export interface StackProps {
  children: ReactNode
  direction?: 'vertical' | 'horizontal'
  gap?: '0' | '025' | '050' | '075' | '100' | '150' | '200' | '250' | '300' | '400' | '500' | '600' | '800' | '1000' | '1200'
  align?: 'start' | 'center' | 'end' | 'stretch'
}

/**
 * 자식을 한 방향으로 쌓고 Canon 간격을 적용한다.
 *
 * <!-- canon:selection source=docs/components/stack.md -->
 * ### 언제 쓰나
 * - 형제 요소 사이에 일정한 간격을 둘 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 목록의 의미가 필요하면 HTML ul 또는 ol과 li를 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 간격은 직접 자식 사이에 적용한다.
 *
 * ### 예시
 * `<Stack gap="200"><div>요약</div><div>상세 내용</div></Stack>`
 */
export function Stack({ children, direction = 'vertical', gap = '100', align = 'stretch' }: StackProps) {
  return (
    <div className="canon-stack" data-direction={direction} data-gap={gap} data-align={align}>
      {children}
    </div>
  )
}
