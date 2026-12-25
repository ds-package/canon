import type { StatusTone } from '../status-tone'

export type StatusDotProps = {
  tone?: StatusTone
} & (
  | { 'aria-label': string; 'aria-hidden'?: false }
  | { 'aria-label'?: never; 'aria-hidden': true }
)

/**
 * 상태를 작은 점으로 표시한다.
 *
 * <!-- canon:selection source=docs/components/status-dot.md -->
 * ### 언제 쓰나
 * - 옆에 상태 설명이 있거나 점에 보조 기술용 이름을 붙일 수 있을 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 상태 이름이나 개수까지 하나의 표시로 묶을 때는 {@link Badge}를 씁니다.
 * - 옆 글자나 문맥 없이 점만 두지 않습니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 점에 이름을 붙이거나 같은 상태를 설명하는 옆 글자와 함께 장식용으로 쓴다.
 * ### 예시
 * `<><StatusDot tone="positive" aria-hidden /> 연결됨</>`
 */
export function StatusDot({ tone = 'neutral', 'aria-label': label, 'aria-hidden': hidden }: StatusDotProps) {
  if (tone !== 'neutral' && tone !== 'informative' && tone !== 'positive' && tone !== 'notice' && tone !== 'negative') {
    throw new Error('StatusDot requires a neutral, informative, positive, notice, or negative tone')
  }
  if (hidden === true ? label !== undefined : typeof label !== 'string' || !label.trim()) {
    throw new Error('StatusDot requires a non-empty aria-label or aria-hidden=true, but not both')
  }

  return (
    <span
      className="canon-status-dot canon-feedback"
      data-tone={tone}
      role={hidden === true ? undefined : 'img'}
      aria-label={label}
      aria-hidden={hidden === true || undefined}
    />
  )
}
