export type BadgeTone = 'neutral' | 'informative' | 'positive' | 'notice' | 'negative'

export interface BadgeProps {
  children: string
  tone?: BadgeTone
}

/**
 * 이름이나 항목 옆에 상태를 짧게 적는 배지다. 누를 수 없다.
 *
 * ### 제약
 * - `children`은 보이는 label이며 비어 있지 않은 텍스트여야 한다(throw).
 * - `tone`은 색이 아니라 상태의 뜻으로 고른다. 뜻이 없는 보조 정보에는 기본값 `neutral`을 쓴다.
 * - 면 처리는 옅은 면 하나다. `variant`는 아직 없다.
 * - 급한 상태를 멀리서 알리는 데는 약하다. 사용자가 바로 알아야 하는 오류는 배지로만 알리지 않는다.
 *
 * ### 예시
 * ```tsx
 * <Badge>수락 대기</Badge>
 * ```
 */
export function Badge({ children, tone = 'neutral' }: BadgeProps) {
  if (typeof children !== 'string' || !children.trim()) {
    throw new Error('Badge requires a visible label')
  }

  return <span className="canon-badge" data-tone={tone}>{children}</span>
}
