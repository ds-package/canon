import { Link as AriaLink } from 'react-aria-components'

export interface OutlineItem {
  href: `#${string}`
  label: string
  items?: readonly OutlineItem[]
}

export interface OutlineProps {
  items: readonly OutlineItem[]
  current?: OutlineItem['href']
  'aria-label': string
}

/**
 * 한 페이지 안의 제목을 계층별 링크로 표시한다.
 *
 * <!-- canon:selection source=docs/components/outline.md -->
 * ### 언제 쓰나
 * - 문서나 가이드 안에서 제목의 계층을 보여 주고 해당 부분으로 바로 이동하게 할 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 같은 영역에서 패널을 바꿔 보여 줄 때는 {@link Tabs}를 씁니다.
 * - 현재 페이지의 상위 경로를 보여 줄 때는 {@link Breadcrumb}를 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 비어 있지 않은 aria-label과 고유한 페이지 내 해시 링크가 필요하다.
 * - 목차는 최대 세 단계까지 중첩한다.
 * - current는 목록에 있는 href를 지정한다.
 *
 * ### 예시
 * `<Outline aria-label="목차" items={[{ href: "#setup", label: "설치" }]} current="#setup" />`
 */
export function Outline({ items, current, 'aria-label': label }: OutlineProps) {
  if (!label?.trim()) {
    throw new Error('Outline requires a non-empty aria-label')
  }

  const targets = new Set<string>()

  function renderList(entries: readonly OutlineItem[], depth: 1 | 2 | 3) {
    return (
      <ul className="canon-outline-list" role="list">
        {entries.map(({ href, label: itemLabel, items: subitems }) => {
          if (!/^#[^\s]+$/.test(href) || targets.has(href) || !itemLabel.trim()) {
            throw new Error('Outline requires unique fragment hrefs and non-empty item labels')
          }
          targets.add(href)
          if (depth === 3 && subitems?.length) {
            throw new Error('Outline supports at most three levels')
          }
          return (
            <li key={href}>
              <AriaLink className="canon-outline-link" href={href} aria-current={current === href ? 'location' : undefined}>{itemLabel}</AriaLink>
              {depth < 3 && subitems?.length ? renderList(subitems, depth === 1 ? 2 : 3) : null}
            </li>
          )
        })}
      </ul>
    )
  }

  const list = renderList(items, 1)
  if (current !== undefined && !targets.has(current)) {
    throw new Error('Outline current must match an item href')
  }

  return <nav className="canon-outline" aria-label={label}>{list}</nav>
}
