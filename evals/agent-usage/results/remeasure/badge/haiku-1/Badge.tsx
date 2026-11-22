/**
 * 목록 항목이나 제목 옆에 붙는 짧은 상태 표시다. 텍스트만 받는다.
 *
 * ### 언제 쓰나
 * - "신규", "품절", "배송 중"처럼 항목의 현재 상태를 한두 단어로 보여줄 때 쓴다.
 * - `status`로 정보, 성공, 주의, 오류 중 어떤 의미인지 정한다.
 *
 * ### 쓰지 않는 경우
 * - 누르는 동작이면 {@link Button}을 쓴다.
 * - 여러 문장의 안내나 오류 설명이면 {@link TextField}의 `errorMessage`나 별도 텍스트를 쓴다.
 * - 선택 여부나 필터를 바꾸는 control이면 {@link Checkbox}나 {@link Switch}를 쓴다.
 *
 * ### 제약
 * - `children`은 비어 있지 않은 텍스트여야 한다(throw). 아이콘이나 rich content를 넣지 않는다.
 * - `status`는 의미를 전달하는 값이다. 색만으로 상태를 구별하지 않도록 텍스트를 함께 쓴다.
 *
 * ### 예시
 * ```tsx
 * <Badge status="positive">신규</Badge>
 * ```
 */
export function Badge({ children, status = 'informative' }: BadgeProps) {
  if (typeof children !== 'string' || !children.trim()) {
    throw new Error('Badge requires non-empty text children')
  }

  return (
    <span className="canon-badge" data-status={status}>
      {children}
    </span>
  )
}

export type BadgeStatus = 'informative' | 'positive' | 'notice' | 'negative'

export interface BadgeProps {
  children: string
  status?: BadgeStatus
}
