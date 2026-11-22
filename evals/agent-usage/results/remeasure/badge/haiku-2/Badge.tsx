export type BadgeStatus = 'informative' | 'positive' | 'notice' | 'negative'

export interface BadgeProps {
  children: string
  status?: BadgeStatus
}

/**
 * 목록 항목이나 제목 옆에 붙어 짧은 상태를 알려 주는 작은 표시다.
 *
 * ### 언제 쓰나
 * - "신규", "품절", "배송 중"처럼 항목의 상태를 한두 단어로 보여 줄 때 쓴다.
 * - 상태의 의도를 `status`로 정한다. 기본값은 `informative`다.
 *
 * ### 쓰지 않는 경우
 * - 사용자가 누를 수 있는 동작이면 {@link Button}을 쓴다.
 * - 설정의 켜짐과 꺼짐을 바꾸는 값이면 {@link Switch}를 쓴다.
 * - 긴 안내나 오류 설명이 필요하면 텍스트로 쓴다. Badge에는 긴 문장을 넣지 않는다.
 *
 * ### 제약
 * - `children`은 비어 있지 않은 문자열이어야 한다(throw). 아이콘만으로 상태를 표현하지 않는다.
 * - 상태의 뜻을 색으로만 전달하지 않도록 `children`에 뜻이 드러나는 말을 쓴다.
 * - 기본값은 `status="informative"`다.
 *
 * ### 예시
 * ```tsx
 * <Badge status="negative">품절</Badge>
 * ```
 */
export function Badge({ children, status = 'informative' }: BadgeProps) {
  if (typeof children !== 'string' || !children.trim()) {
    throw new Error('Badge requires a non-empty string children')
  }

  return (
    <span className="canon-badge" data-status={status}>
      {children}
    </span>
  )
}
