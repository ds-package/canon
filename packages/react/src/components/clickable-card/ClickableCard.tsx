import type { ReactNode } from 'react'
import { Button, Link, type ButtonProps } from 'react-aria-components'

export type ClickableCardProps = {
  children: ReactNode
  disabled?: boolean
  'aria-label'?: string
} & (
  | { href: string; onPress?: never }
  | { href?: never; onPress: NonNullable<ButtonProps['onPress']> }
)

/**
 * 카드 면 전체를 하나의 링크나 버튼으로 사용한다.
 *
 * <!-- canon:selection source=docs/components/clickable-card.md -->
 * ### 언제 쓰나
 * - 보고서 요약처럼 여러 표시 요소를 묶은 카드 전체가 한 곳으로 이동하거나 하나의 동작을 실행할 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 함께 읽을 콘텐츠를 한 면에 배치할 때는 {@link Card}를 씁니다.
 * - 이름과 설명을 표시용 목록의 한 줄로 보여 줄 때는 {@link ListItem}을 씁니다.
 * - 텍스트만으로 이동을 안내할 때는 {@link Link}를 씁니다.
 * - 짧은 이름으로 동작을 실행할 때는 {@link Button}을 씁니다.
 * - 카드를 선택 상태로 유지할 때는 {@link SelectableCard}를 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - href와 onPress 중 하나를 지정한다(throw).
 * - 내부에 다른 링크나 버튼을 넣지 않는다.
 *
 * ### 예시
 * `<ClickableCard href="/reports">보고서 보기</ClickableCard>`
 */
export function ClickableCard({ children, disabled, href, onPress, 'aria-label': label }: ClickableCardProps) {
  if (href !== undefined && (typeof href !== 'string' || !href.trim() || onPress !== undefined)) {
    throw new Error('ClickableCard requires either a non-empty href or onPress')
  }
  if (href === undefined && typeof onPress !== 'function') {
    throw new Error('ClickableCard requires either a non-empty href or onPress')
  }

  if (href !== undefined) {
    return <Link className="canon-clickable-card" aria-label={label} href={disabled ? undefined : href} isDisabled={disabled}>{children}</Link>
  }

  return <Button className="canon-clickable-card" aria-label={label} onPress={onPress} isDisabled={disabled}>{children}</Button>
}
