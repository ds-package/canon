import { Children, createContext, isValidElement, useContext, type ReactNode } from 'react'

import { Text } from '../text/Text'

const ListContext = createContext(false)

export interface ListProps {
  children: ReactNode
}

/**
 * 표시용 목록에서 ListItem을 묶는다.
 *
 * ### 제약
 * - 직접 자식으로 ListItem만 받는다.
 */
export function List({ children }: ListProps) {
  const items = Children.toArray(children)
  if (items.some((item) => !isValidElement(item) || item.type !== ListItem)) {
    throw new Error('List requires direct ListItem children')
  }

  return (
    <ul className="canon-list" role="list">
      <ListContext.Provider value>{items}</ListContext.Provider>
    </ul>
  )
}

export interface ListItemProps {
  children: string
  description?: string
  leading?: ReactNode
  trailing?: ReactNode
}

/**
 * 표시용 목록의 한 줄이다.
 *
 * <!-- canon:selection source=docs/components/list-item.md -->
 * ### 언제 쓰나
 * - 이름, 선택적 보조 설명, 앞뒤 표시 요소를 목록으로 보여 줄 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 팝업에서 실행할 명령은 {@link Menu}의 MenuItem을 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - List의 직접 자식으로 쓰고 슬롯에는 표시용 콘텐츠만 넣는다.
 *
 * ### 예시
 * `<List><ListItem description="PDF">주간 보고서</ListItem></List>`
 */
export function ListItem({ children, description, leading, trailing }: ListItemProps) {
  const insideList = useContext(ListContext)
  if (!insideList) {
    throw new Error('ListItem requires a List parent')
  }
  if (typeof children !== 'string' || !children.trim()) {
    throw new Error('ListItem requires non-empty text children')
  }

  return (
    <li className="canon-list-item">
      <ListContext.Provider value={false}>
        {leading}
        <div className="canon-list-item-text">
          <Text size={14} strong>{children}</Text>
          {description && <Text size={13} color="low">{description}</Text>}
        </div>
        {trailing}
      </ListContext.Provider>
    </li>
  )
}
