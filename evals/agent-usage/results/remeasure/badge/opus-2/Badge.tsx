export type BadgeStatus = 'informative' | 'positive' | 'notice' | 'negative'

export interface BadgeProps {
  children: string
  status: BadgeStatus
}

const BADGE_STATUSES: readonly BadgeStatus[] = ['informative', 'positive', 'notice', 'negative']

/**
 * 목록 항목이나 제목 옆에 짧은 상태를 텍스트로 보여 주는 badge다.
 *
 * ### 언제 쓰나
 * - '신규', '품절', '배송 중'처럼 항목의 현재 상태를 한두 단어로 붙일 때 쓴다.
 *
 * ### 쓰지 않는 경우
 * - 누르거나 선택하는 동작이 필요하면 {@link Button}이나 {@link Checkbox}를 쓴다. Badge는 interactive가 아니다.
 * - 설정을 켜고 끄는 상태면 {@link Switch}를 쓴다.
 * - 사용자가 확인하고 결정해야 하는 메시지면 {@link Dialog}를 쓴다.
 *
 * ### 제약
 * - `children`은 보이는 상태 이름이며 비어 있지 않은 텍스트여야 한다(throw).
 * - `status`는 `informative`, `positive`, `notice`, `negative` 중 하나여야 한다(throw). 기본값은 없다.
 * - 색은 `status`를 보조할 뿐이다. 상태의 뜻은 `children` 텍스트만으로 전달되어야 한다.
 *
 * ### 예시
 * ```tsx
 * <Badge status="informative">신규</Badge>
 * ```
 */
export function Badge({ children, status }: BadgeProps) {
  if (typeof children !== 'string' || !children.trim()) {
    throw new Error('Badge requires a visible label')
  }
  if (!BADGE_STATUSES.includes(status)) {
    throw new Error('Badge requires status to be informative, positive, notice, or negative')
  }

  return (
    <span className="canon-badge" data-status={status}>
      {children}
    </span>
  )
}
