import { Link as AriaLink } from 'react-aria-components'

export type LinkProps = {
  href: string
  children: string
} & (
  | { target?: '_self'; newWindowLabel?: never }
  | { target: '_blank'; newWindowLabel: string }
)

/**
 * 다른 위치로 이동하는 글자 링크다.
 *
 * <!-- canon:selection source=docs/components/link.md -->
 * ### 언제 쓰나
 * - 문장 안이나 독립된 글자로 다른 페이지나 위치를 안내할 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 현재 화면에서 명령을 실행할 때는 {@link Button}을 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 새 탭을 열 때는 서비스 언어로 안내를 지정한다.
 *
 * ### 예시
 * `<Link href="/reports">보고서 보기</Link>`
 */
export function Link({ href, children, target, newWindowLabel }: LinkProps) {
  if (typeof href !== 'string' || !href.trim()) {
    throw new Error('Link requires a non-empty href')
  }
  if (typeof children !== 'string' || !children.trim()) {
    throw new Error('Link requires non-empty text children')
  }
  if (target !== undefined && target !== '_self' && target !== '_blank') {
    throw new Error('Link requires target to be _self or _blank')
  }
  if (target === '_blank' && (typeof newWindowLabel !== 'string' || !newWindowLabel.trim())) {
    throw new Error('Link requires a non-empty newWindowLabel when target is _blank')
  }
  if (target !== '_blank' && newWindowLabel !== undefined) {
    throw new Error('Link requires target _blank when newWindowLabel is set')
  }

  return (
    <AriaLink className="canon-link" href={href} target={target} rel={target === '_blank' ? 'noopener noreferrer' : undefined}>
      {children}
      {target === '_blank' && <span className="canon-link-new-window-label"> ({newWindowLabel})</span>}
    </AriaLink>
  )
}
