import type { ReactNode } from 'react'
import type { StackProps } from '../stack/Stack'

const columnCounts = [1, 2, 3, 4] as const

export interface GridProps {
  children: ReactNode
  as?: 'div' | 'ul' | 'ol'
  columns?: (typeof columnCounts)[number]
  gap?: StackProps['gap']
}

/**
 * 자식을 같은 너비의 열에 배치한다.
 *
 * <!-- canon:selection source=docs/components/grid.md -->
 * ### 언제 쓰나
 * - 여러 카드나 목록 항목을 같은 너비의 열에 놓을 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 자식을 한 방향으로 쌓을 때는 {@link Stack}을 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 목록으로 렌더할 때 직접 자식으로 li를 넣는다.
 *
 * ### 예시
 * `<Grid as="ul" columns={2}><li>보고서</li><li>자료</li></Grid>`
 */
export function Grid({ children, as: Element = 'div', columns = 2, gap = '100' }: GridProps) {
  if (!columnCounts.includes(columns)) {
    throw new Error('Grid requires columns from 1 to 4')
  }

  // Safari VoiceOver에서 목록 표식을 숨겨도 목록 의미를 유지한다.
  return (
    <Element className="canon-grid" data-columns={columns} data-gap={gap} role={Element === 'div' ? undefined : 'list'}>
      {children}
    </Element>
  )
}
