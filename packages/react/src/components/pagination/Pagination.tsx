import { Button as AriaButton } from 'react-aria-components'

export interface PaginationProps {
  'aria-label': string
  page: number
  pageCount: number
  onPageChange: (page: number) => void
  previousLabel?: string
  nextLabel?: string
  getPageLabel?: (page: number) => string
}

/**
 * 같은 화면에서 페이지 단위로 나눈 결과를 탐색한다.
 *
 * <!-- canon:selection source=docs/components/pagination.md -->
 * ### 언제 쓰나
 * - 검색 결과나 보고서처럼 같은 영역에서 여러 페이지의 결과를 차례로 확인할 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 목적지가 별도 URL이면 {@link Link}를 씁니다.
 * - 같은 화면의 다른 내용 패널을 고를 때는 {@link Tabs}를 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - `onPageChange`에서 받은 페이지를 `page`에 반영한다.
 *
 * ### 예시
 * ```tsx
 * <Pagination aria-label="보고서 페이지" page={page} pageCount={5} onPageChange={setPage} />
 * ```
 */
export function Pagination({
  'aria-label': label,
  page,
  pageCount,
  onPageChange,
  previousLabel = 'Previous',
  nextLabel = 'Next',
  getPageLabel = (number) => `Page ${number}`,
}: PaginationProps) {
  if ([label, previousLabel, nextLabel].some((name) => typeof name !== 'string' || !name.trim())) {
    throw new Error('Pagination requires non-empty navigation, previous, and next labels')
  }
  if (!Number.isSafeInteger(pageCount) || pageCount < 1 || !Number.isSafeInteger(page) || page < 1 || page > pageCount) {
    throw new Error('Pagination requires integer pages with 1 <= page <= pageCount')
  }
  if (typeof onPageChange !== 'function' || typeof getPageLabel !== 'function') {
    throw new Error('Pagination requires onPageChange and getPageLabel functions')
  }

  const pages = pageCount <= 7
    ? Array.from({ length: pageCount }, (_, index) => index + 1)
    : page <= 4
      ? [1, 2, 3, 4, 5, 'end-gap', pageCount]
      : page >= pageCount - 3
        ? [1, 'start-gap', pageCount - 4, pageCount - 3, pageCount - 2, pageCount - 1, pageCount]
        : [1, 'start-gap', page - 1, page, page + 1, 'end-gap', pageCount]

  return (
    <nav className="canon-pagination" aria-label={label}>
      <AriaButton className="canon-pagination-control" aria-disabled={page === 1 || undefined} onPress={() => {
        if (page > 1) onPageChange(page - 1)
      }}>
        {previousLabel}
      </AriaButton>
      {pages.map((number) => {
        if (typeof number === 'string') {
          return <span className="canon-pagination-ellipsis" aria-hidden data-page-count={pageCount} key={number}><span>…</span></span>
        }
        const pageLabel = getPageLabel(number)
        if (typeof pageLabel !== 'string' || !pageLabel.trim()) {
          throw new Error('Pagination requires getPageLabel to return a non-empty label')
        }
        return (
          <AriaButton
            key={number}
            className="canon-pagination-page"
            data-page-count={pageCount}
            aria-label={pageLabel}
            aria-current={number === page ? 'page' : undefined}
            onPress={() => { if (number !== page) onPageChange(number) }}
          >
            <span>{number}</span>
          </AriaButton>
        )
      })}
      <AriaButton className="canon-pagination-control" aria-disabled={page === pageCount || undefined} onPress={() => {
        if (page < pageCount) onPageChange(page + 1)
      }}>
        {nextLabel}
      </AriaButton>
    </nav>
  )
}
