import type { ReactNode } from 'react'

export interface TableProps {
  caption: string
  columns: readonly { id: string; label: string; align?: 'start' | 'end'; rowHeader?: boolean }[]
  rows: readonly { id: string; cells: readonly ReactNode[] }[]
}

/**
 * 같은 열을 기준으로 여러 행을 비교하는 읽기 전용 표다.
 *
 * <!-- canon:selection source=docs/components/table.md -->
 * ### 언제 쓰나
 * - 이름, 건수, 상태처럼 같은 항목을 행마다 비교할 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 각 항목을 한 줄씩 읽고 공통 열로 비교할 필요가 없으면 {@link ListItem}을 씁니다.
 * - 표시할 내용이 없고 다음 행동을 안내할 때는 {@link EmptyState}를 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 각 행의 셀 수와 순서를 열 정의에 맞춘다.
 *
 * ### 예시
 * ```tsx
 * <Table caption="보고서" columns={[{ id: "title", label: "제목" }]} rows={[{ id: "weekly", cells: ["주간 보고서"] }]} />
 * ```
 */
export function Table({ caption, columns, rows }: TableProps) {
  if (typeof caption !== 'string' || !caption.trim()) {
    throw new Error('Table requires a non-empty caption')
  }
  if (!columns.length || columns.some(({ label, align }) =>
    typeof label !== 'string' || !label.trim() || (align !== undefined && align !== 'start' && align !== 'end')
  )) {
    throw new Error('Table requires labeled columns with start or end alignment')
  }
  if (rows.some(({ cells }) => cells.length !== columns.length)) {
    throw new Error('Table requires one cell per column in each row')
  }

  return (
    <div className="canon-table-scroll" role="region" aria-label={caption} tabIndex={0}>
      <table className="canon-table">
        <caption>{caption}</caption>
        <thead>
          <tr>
            {columns.map(({ id, label, align = 'start' }) => (
              <th key={id} scope="col" data-align={align}>{label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ id, cells }) => (
            <tr key={id}>
              {columns.map(({ id: columnId, align = 'start', rowHeader }, index) => rowHeader ? (
                <th key={columnId} scope="row" data-align={align}>{cells[index]}</th>
              ) : (
                <td key={columnId} data-align={align}>{cells[index]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
