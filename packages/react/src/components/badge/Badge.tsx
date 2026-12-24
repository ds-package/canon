import type { ReactNode } from 'react'

export type BadgeTone = 'neutral' | 'informative' | 'positive' | 'notice' | 'negative'

export interface BadgeProps {
  children: ReactNode
  tone?: BadgeTone
  variant?: 'subtle' | 'outline'
  'aria-label'?: string
}

/**
 * 대상 옆에 상태나 개수를 표시한다.
 *
 * <!-- canon:selection source=docs/components/badge.md -->
 * ### 언제 쓰나
 * - 대상의 상태를 짧은 텍스트로 표시하거나 읽지 않은 항목의 수를 붙일 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 작업 진행 중에는 {@link Spinner}를 쓰고, 동작 결과나 지속 안내에는 {@link ToastProvider} 또는 {@link Banner}를 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 숫자만 표시할 때는 이름에 세는 대상을 포함한다.
 *
 * ### 예시
 * `<Badge aria-label="읽지 않은 메시지 3개">3</Badge>`
 */
export function Badge({ children, tone = 'neutral', variant = 'subtle', 'aria-label': label }: BadgeProps) {
  return (
    <span className="canon-badge canon-feedback" data-tone={tone} data-variant={variant}
      role={label ? 'img' : undefined} aria-label={label}>
      {label ? <span aria-hidden="true">{children}</span> : children}
    </span>
  )
}
