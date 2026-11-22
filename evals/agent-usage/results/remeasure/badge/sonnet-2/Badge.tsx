export type BadgeStatus = 'informative' | 'positive' | 'notice' | 'negative'

export interface BadgeProps {
  children: string
  status: BadgeStatus
}

const BADGE_STATUSES: readonly BadgeStatus[] = ['informative', 'positive', 'notice', 'negative']

/**
 * 목록 항목 옆에 '신규', '품절', '배송 중' 같은 짧은 상태를 보여주는 badge다.
 *
 * ### 언제 쓰나
 * - 항목의 상태를 한두 단어로 덧붙여 알릴 때 쓴다.
 * - 상호작용이 없는 읽기 전용 표시일 때 쓴다.
 *
 * ### 쓰지 않는 경우
 * - 누르면 동작하거나 이동해야 하면 {@link Button}을 쓴다.
 * - 켜고 끄는 설정이면 {@link Switch}를 쓴다.
 * - 선택 여부를 입력받으면 {@link Checkbox}를 쓴다.
 *
 * ### 제약
 * - `children`은 비어 있지 않은 짧은 텍스트여야 한다(throw).
 * - `status`는 `informative`, `positive`, `notice`, `negative` 중 하나여야 한다(throw). 기본값이 없다.
 * - 색만으로 의미를 전달하지 않는다. 상태 이름이 `children` 텍스트에 있어야 한다.
 *
 * ### 예시
 * ```tsx
 * <Badge status="positive">신규</Badge>
 * ```
 */
export function Badge({ children, status }: BadgeProps) {
  if (typeof children !== 'string' || !children.trim()) {
    throw new Error('Badge requires visible text')
  }
  if (!BADGE_STATUSES.includes(status)) {
    throw new Error('Badge requires a valid status')
  }

  return (
    <span className="canon-badge" data-status={status}>
      {children}
    </span>
  )
}
