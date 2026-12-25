import { createContext, useContext, type ReactNode } from 'react'
import type { StackProps } from '../stack/Stack'

const MetadataListContext = createContext(false)
const gaps = ['0', '025', '050', '075', '100', '150', '200', '250', '300', '400', '500', '600', '800', '1000', '1200'] as const

export interface MetadataListProps {
  children: ReactNode
  direction?: StackProps['direction']
  gap?: StackProps['gap']
}

export interface MetadataListItemProps {
  label: string
  children: ReactNode
}

/**
 * 이름과 값의 쌍을 목록으로 표시한다.
 *
 * <!-- canon:selection source=docs/components/metadata-list.md -->
 * ### 언제 쓰나
 * - 문서 형식이나 언어처럼 항목의 속성 이름과 값을 함께 보여 줄 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 입력에 이름을 연결할 때는 {@link Field}를 씁니다.
 * - 속성 쌍 대신 항목 하나를 목록의 한 줄로 보여 줄 때는 {@link ListItem}을 씁니다.
 * - 줄 전체를 눌러 이동해야 하는 경우에는 동작이 있는 목록 항목을 사용합니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - MetadataListItem을 목록 바로 아래에 렌더한다.
 *
 * ### 예시
 * `<MetadataList><MetadataListItem label="형식">PDF</MetadataListItem></MetadataList>`
 */
export function MetadataList({ children, direction = 'vertical', gap = '100' }: MetadataListProps) {
  if (direction !== 'vertical' && direction !== 'horizontal') {
    throw new Error('MetadataList requires a vertical or horizontal direction')
  }
  if (!gaps.includes(gap)) throw new Error('MetadataList requires a Stack gap')

  return (
    <dl className="canon-metadata-list" data-direction={direction} data-gap={gap}>
      <MetadataListContext.Provider value>{children}</MetadataListContext.Provider>
    </dl>
  )
}

/**
 * 메타데이터 목록에서 단일 이름과 값을 정의한다.
 *
 * ### 제약
 * - MetadataList 안에서 쓰고 비어 있지 않은 label을 지정한다.
 *
 * ### 예시
 * `<MetadataList><MetadataListItem label="형식">PDF</MetadataListItem></MetadataList>`
 */
export function MetadataListItem({ label, children }: MetadataListItemProps) {
  if (!useContext(MetadataListContext)) throw new Error('MetadataListItem requires a MetadataList parent')
  if (typeof label !== 'string' || !label.trim()) throw new Error('MetadataListItem requires a non-empty label')

  return (
    <div className="canon-metadata-list-item">
      <dt className="canon-metadata-list-label">{label}</dt>
      <dd className="canon-metadata-list-value">
        <MetadataListContext.Provider value={false}>{children}</MetadataListContext.Provider>
      </dd>
    </div>
  )
}
