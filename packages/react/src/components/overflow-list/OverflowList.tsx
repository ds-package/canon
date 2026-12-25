import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { VisuallyHidden } from '../visually-hidden/VisuallyHidden'

export interface OverflowListItem {
  id: string
  children: ReactNode
}

export interface OverflowListProps {
  items: readonly OverflowListItem[]
  overflowLabel: string
  renderOverflow?: (items: readonly OverflowListItem[], count: number) => ReactNode
}

function fittingCount(list: HTMLUListElement, reserve: number) {
  const width = list.getBoundingClientRect().width
  const gap = Number.parseFloat(getComputedStyle(list).columnGap) || 0
  let used = reserve
  let count = 0
  for (const item of list.querySelectorAll(':scope > [data-overflow-item]')) {
    used += item.getBoundingClientRect().width
    if (count > 0 || reserve > 0) used += gap
    if (used > width) break
    count += 1
  }
  return count
}

/**
 * 항목을 한 줄에 두고 폭이 부족하면 뒤쪽부터 접는다.
 *
 * <!-- canon:selection source=docs/components/overflow-list.md -->
 * ### 언제 쓰나
 * - 가로 한 줄을 유지하면서 들어갈 수 있는 앞쪽 항목을 먼저 보여 줄 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 관련 동작을 화살표 키로 탐색해야 하면 {@link Toolbar}를 씁니다.
 * - 폭과 관계없이 관련 명령을 버튼 하나로 열어야 하면 {@link Menu}를 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 항목마다 고유한 id를 지정하고 overflowLabel에 {count}를 넣는다.
 * - renderOverflow로 표시할 버튼은 목록의 가용 폭 안에 들어야 한다. 접힌 항목이 늘어나도 버튼의 너비가 줄지 않게 한다.
 *
 * ### 예시
 * `<OverflowList items={[{ id: "docs", children: "문서" }]} overflowLabel="숨긴 항목 {count}개" />`
 */
export function OverflowList({ items, overflowLabel, renderOverflow }: OverflowListProps) {
  const listRef = useRef<HTMLUListElement>(null)
  const overflowRef = useRef<HTMLLIElement>(null)
  const [limit, setLimit] = useState<number | null>(null)

  if (!overflowLabel?.includes('{count}')) {
    throw new Error('OverflowList requires overflowLabel containing {count}')
  }
  const ids = new Set<string>()
  for (const { id } of items) {
    if (typeof id !== 'string' || !id.trim() || ids.has(id)) {
      throw new Error('OverflowList requires unique non-empty item ids')
    }
    ids.add(id)
  }

  const visibleCount = Math.min(limit ?? items.length, items.length)
  const hiddenItems = items.slice(visibleCount)

  useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return

    const measure = () => setLimit(fittingCount(list, 0))
    measure()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure)
    observer?.observe(list)
    for (const item of list.querySelectorAll(':scope > [data-overflow-item]')) {
      observer?.observe(item)
    }
    return () => observer?.disconnect()
  }, [items])

  useLayoutEffect(() => {
    const list = listRef.current
    const overflow = overflowRef.current
    if (!list || !overflow) return

    const fits = fittingCount(list, overflow.getBoundingClientRect().width)
    if (fits < visibleCount) setLimit(fits)
  })

  return (
    <>
      <ul ref={listRef} className="canon-overflow-list" role="list">
        {items.map(({ id, children }, index) => {
          const hidden = index >= visibleCount
          return (
            <li key={id} className="canon-overflow-list-item" data-overflow-item="" data-overflow-hidden={hidden || undefined} inert={hidden || undefined} aria-hidden={hidden || undefined}>
              {children}
            </li>
          )
        })}
        {hiddenItems.length > 0 && (
          <li ref={overflowRef} className="canon-overflow-list-more" aria-hidden={!renderOverflow || undefined}>
            {renderOverflow ? renderOverflow(hiddenItems, hiddenItems.length) : `+${hiddenItems.length}`}
          </li>
        )}
      </ul>
      <VisuallyHidden><span role="status">{hiddenItems.length > 0 ? overflowLabel.replace(/\{count\}/g, String(hiddenItems.length)) : ''}</span></VisuallyHidden>
    </>
  )
}
