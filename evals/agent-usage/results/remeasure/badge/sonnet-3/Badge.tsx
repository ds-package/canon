export type BadgeStatus = 'informative' | 'positive' | 'notice' | 'negative'

export interface BadgeProps {
  children: string
  status?: BadgeStatus
}

const BADGE_STATUSES: readonly BadgeStatus[] = ['informative', 'positive', 'notice', 'negative']

/**
 * 항목 옆에 짧은 상태 텍스트를 보여주는 읽기 전용 badge다.
 *
 * ### 언제 쓰나
 * - 목록 항목 옆에 '신규', '품절', '배송 중'처럼 짧은 상태를 붙일 때 쓴다.
 *
 * ### 쓰지 않는 경우
 * - 누르거나 화면을 이동하는 동작이면 {@link Button}을 쓴다.
 * - 입력 검증 실패를 알리면 해당 field의 `invalid`와 `errorMessage`를 쓴다.
 *
 * ### 제약
 * - `children`은 보이는 텍스트이며 비어 있지 않아야 한다(throw). 색만으로 상태를 전달하지 않는다.
 * - `status`는 `informative`, `positive`, `notice`, `negative` 중 하나다(throw). 생략하면 중립 표시이며 별도 `neutral` 값은 없다.
 * - 상호작용하지 않으므로 focus, `onPress`, `disabled`를 받지 않는다.
 *
 * ### 예시
 * ```tsx
 * <Badge status="negative">품절</Badge>
 * ```
 */
export function Badge({ children, status }: BadgeProps) {
  if (typeof children !== 'string' || !children.trim()) {
    throw new Error('Badge requires visible text')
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
