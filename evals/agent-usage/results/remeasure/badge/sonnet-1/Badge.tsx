export type BadgeStatus = 'informative' | 'positive' | 'notice' | 'negative'

export interface BadgeProps {
  children: string
  status: BadgeStatus
}

/**
 * 목록 항목 옆에 '신규', '품절', '배송 중'처럼 짧은 상태를 보여주는 badge다.
 *
 * ### 언제 쓰나
 * - 항목의 현재 상태를 짧은 텍스트 하나로 덧붙일 때 쓴다.
 *
 * ### 쓰지 않는 경우
 * - 눌러서 작업을 실행하거나 이동하면 {@link Button}을 쓴다.
 * - 값을 켜고 끄거나 고르게 하면 {@link Switch}, {@link Checkbox}, {@link Select}를 쓴다.
 *
 * ### 제약
 * - `children`은 비어 있지 않은 텍스트여야 한다(throw). 색만으로 상태를 전달하지 않도록 상태 이름을 텍스트로 쓴다.
 * - `status`는 필수이며 기본값이 없다. 값은 의미를 고르는 것이고 색을 고르는 것이 아니다.
 * - 상호작용하지 않으며 `className`을 받지 않는다.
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

  return (
    <span className="canon-badge" data-status={status}>
      {children}
    </span>
  )
}
