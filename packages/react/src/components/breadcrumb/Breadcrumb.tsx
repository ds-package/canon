import { Link } from '../link/Link'

export interface BreadcrumbProps {
  items: readonly { href: string; label: string }[]
  current: string
  'aria-label': string
}

/**
 * 상위 경로와 현재 페이지를 표시한다.
 *
 * <!-- canon:selection source=docs/components/breadcrumb.md -->
 * ### 언제 쓰나
 * - 계층형 사이트에서 현재 위치를 보여 주고 상위 페이지로 돌아갈 수 있게 할 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 문장 안에서 관련 위치 하나로 안내할 때는 {@link Link}를 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 상위 항목을 바깥에서 안쪽 순서로 넘긴다.
 *
 * ### 예시
 * `<Breadcrumb aria-label="경로" items={[{ href: "/docs", label: "문서" }]} current="설정" />`
 */
export function Breadcrumb({ items, current, 'aria-label': label }: BreadcrumbProps) {
  if (typeof label !== 'string' || !label.trim()) {
    throw new Error('Breadcrumb requires a non-empty aria-label')
  }
  if (typeof current !== 'string' || !current.trim()) {
    throw new Error('Breadcrumb requires a non-empty current page label')
  }
  if (!Array.isArray(items) || items.some((item) =>
    !item || typeof item.href !== 'string' || !item.href.trim() ||
    typeof item.label !== 'string' || !item.label.trim()
  )) {
    throw new Error('Breadcrumb requires items with non-empty href and label')
  }

  return (
    <nav className="canon-breadcrumb" aria-label={label}>
      <ol className="canon-breadcrumb-list" role="list">
        {items.map((item, index) => (
          <li className="canon-breadcrumb-item" key={index}>
            <Link href={item.href}>{item.label}</Link>
            <span className="canon-breadcrumb-separator" aria-hidden="true">/</span>
          </li>
        ))}
        <li className="canon-breadcrumb-item"><span aria-current="page">{current}</span></li>
      </ol>
    </nav>
  )
}
