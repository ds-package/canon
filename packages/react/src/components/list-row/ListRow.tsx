import type { ReactNode } from 'react'
import { Button } from 'react-aria-components'
import { CaretRight as CaretRightIcon } from '@phosphor-icons/react'

export interface ListRowProps {
  title: string
  /** 왼쪽에 두는 아이콘이나 날짜다. */
  leading?: ReactNode
  description?: string
  /** 오른쪽에 두는 짧은 값이다. 개수나 날짜를 적는다. */
  trailing?: string
  onPress: () => void
}

/**
 * 목록의 한 줄이다. 누르면 그 항목의 화면으로 들어간다.
 *
 * ### 제약
 * - `title`은 비어 있지 않은 텍스트여야 한다(throw).
 * - 줄 전체가 버튼 하나다. `leading` 안에 누르는 요소를 넣지 않는다.
 * - `description`은 한 줄로 자른다. 끝까지 읽어야 하는 내용은 들어간 화면에 둔다.
 * - `trailing`은 개수나 날짜처럼 짧은 값이다. 동작이나 아이콘을 넣지 않는다.
 * - 줄 사이는 아래 테두리로만 나눈다. 누를 수 있다는 표시는 오른쪽 화살표뿐이다.
 *
 * ### 예시
 * ```tsx
 * <ListRow title="3월 4일" description="점심 약속" trailing="2개" onPress={open} />
 * ```
 */
export function ListRow({ title, leading, description, trailing, onPress }: ListRowProps) {
  if (typeof title !== 'string' || !title.trim()) {
    throw new Error('ListRow requires a title')
  }

  return (
    <Button className="canon-list-row" onPress={onPress}>
      <span className="canon-list-row-overlay" aria-hidden />
      {leading}
      <span className="canon-list-row-text">
        <span className="canon-list-row-title">{title}</span>
        {description && <span className="canon-list-row-description">{description}</span>}
      </span>
      {trailing && <span className="canon-list-row-trailing">{trailing}</span>}
      <CaretRightIcon className="canon-list-row-caret" aria-hidden />
    </Button>
  )
}
