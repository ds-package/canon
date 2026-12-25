import type { ReactNode } from 'react'
import { unwrapFragments } from '../selection-children'
import { VisuallyHidden } from '../visually-hidden/VisuallyHidden'

export type AvatarGroupProps = { children: ReactNode } & (
  | { 'aria-label': string; 'aria-labelledby'?: string }
  | { 'aria-label'?: string; 'aria-labelledby': string }
) & (
  | { maxVisible?: never; overflowLabel?: never }
  | { maxVisible: number; overflowLabel: string }
)

/**
 * 여러 Avatar를 겹치고 표시 한도를 넘은 수를 보여 준다.
 *
 * <!-- canon:selection source=docs/components/avatar-group.md -->
 * ### 언제 쓰나
 * - 여러 참여자를 좁은 공간에서 함께 표시할 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 한 사람이나 조직만 표시할 때는 {@link Avatar}를 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 그룹 이름을 지정한다. 자식 Avatar는 md 크기를 사용한다.
 * - maxVisible을 지정하면 {count}가 포함된 overflowLabel을 함께 전달한다.
 *
 * ### 예시
 * `<AvatarGroup aria-label="작성자"><Avatar name="Mina Park" /></AvatarGroup>`
 */
export function AvatarGroup({
  children, maxVisible, overflowLabel, 'aria-label': label, 'aria-labelledby': labelledBy,
}: AvatarGroupProps) {
  if (!label?.trim() && !labelledBy?.trim()) {
    throw new Error('AvatarGroup requires aria-label or aria-labelledby')
  }
  if (maxVisible !== undefined && (!Number.isSafeInteger(maxVisible) || maxVisible < 1)) {
    throw new Error('AvatarGroup requires a positive integer maxVisible')
  }
  if (maxVisible !== undefined && (typeof overflowLabel !== 'string' || !overflowLabel.includes('{count}'))) {
    throw new Error('AvatarGroup requires overflowLabel containing {count} when maxVisible is set')
  }

  const avatars = unwrapFragments(children)
  const limit = maxVisible ?? avatars.length
  const remaining = avatars.length - limit
  return (
    <div className="canon-avatar-group" role="group" aria-label={label} aria-labelledby={labelledBy}>
      {avatars.slice(0, limit)}
      {remaining > 0 && (
        <span className="canon-avatar-group-overflow">
          <span aria-hidden="true">+{remaining}</span>
          <VisuallyHidden>{overflowLabel?.replace('{count}', String(remaining))}</VisuallyHidden>
        </span>
      )}
    </div>
  )
}
