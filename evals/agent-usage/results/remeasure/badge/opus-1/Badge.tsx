export type BadgeStatus = 'informative' | 'positive' | 'notice' | 'negative'

export interface BadgeProps {
  status: BadgeStatus
  children: string
}

const BADGE_STATUSES: readonly BadgeStatus[] = ['informative', 'positive', 'notice', 'negative']

/**
 * 항목 옆에 짧은 상태 텍스트를 보여 주는 정적 badge다.
 *
 * ### 언제 쓰나
 * - 목록 항목이나 제목 옆에 `신규`, `품절`, `배송 중`처럼 짧은 상태를 붙이면 쓴다.
 *
 * ### 쓰지 않는 경우
 * - 누르면 작업을 실행하거나 화면을 이동해야 하면 {@link Button}을 쓴다.
 * - 사용자가 켜고 끄는 상태면 {@link Checkbox}나 {@link Switch}를 쓴다.
 * - 입력 검증 실패는 field의 `invalid`와 `errorMessage`로 표현한다.
 *
 * ### 제약
 * - `children`은 보이는 상태 텍스트이며 비어 있지 않은 텍스트여야 한다(throw).
 * - `status`는 `informative`, `positive`, `notice`, `negative` 중 하나여야 한다(throw). 기본값은 없다.
 * - 의미는 텍스트가 전달한다. `status` 색만으로 상태를 구분하게 만들지 않는다.
 * - live region이 아니다. 바뀐 상태를 보조 기술에 알려야 하면 Badge로 대신하지 않는다.
 *
 * ### 예시
 * ```tsx
 * <Badge status="informative">배송 중</Badge>
 * ```
 */
export function Badge({ status, children }: BadgeProps) {
  if (typeof children !== 'string' || !children.trim()) {
    throw new Error('Badge requires visible text')
  }
  if (!BADGE_STATUSES.includes(status)) {
    throw new Error('Badge requires a supported status')
  }

  return (
    <span className="canon-badge" data-status={status}>
      {children}
    </span>
  )
}
