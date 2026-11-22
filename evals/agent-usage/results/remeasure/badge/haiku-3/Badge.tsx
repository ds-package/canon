export type BadgeStatus = 'informative' | 'positive' | 'notice' | 'negative'

export interface BadgeProps {
  children: string
  status?: BadgeStatus
}

const BADGE_STATUSES: readonly BadgeStatus[] = ['informative', 'positive', 'notice', 'negative']

/**
 * 목록 항목 옆에 붙는 짧은 상태 표시다.
 *
 * ### 언제 쓰나
 * - 항목의 상태를 한두 단어로 알릴 때 쓴다(예: 신규, 품절, 배송 중).
 * - 의미가 있는 상태는 `status`로 정하고, 상태가 없는 분류 표시는 `status`를 생략한다.
 *
 * ### 쓰지 않는 경우
 * - 누르면 실행되는 동작이면 {@link Button}을 쓴다.
 * - 설정을 켜고 끄면 {@link Switch}를 쓴다.
 * - 긴 설명이나 입력 오류를 알리는 문장은 Badge에 넣지 않는다.
 *
 * ### 제약
 * - `children`은 비어 있지 않은 텍스트여야 한다(throw).
 * - `status`는 `'informative' | 'positive' | 'notice' | 'negative'` 중 하나여야 한다(throw).
 * - 상태를 색으로만 구분하지 않는다. 의미는 `children` 텍스트가 전달한다.
 *
 * ### 예시
 * ```tsx
 * <Badge status="negative">품절</Badge>
 * ```
 */
export function Badge({ children, status }: BadgeProps) {
  if (typeof children !== 'string' || !children.trim()) {
    throw new Error('Badge requires a visible label')
  }
  if (status !== undefined && !BADGE_STATUSES.includes(status)) {
    throw new Error('Badge status must be informative, positive, notice, or negative')
  }

  return (
    <span className="canon-badge" data-status={status}>
      {children}
    </span>
  )
}
