'use client'

import { X as XIcon } from '@phosphor-icons/react'

import { IconButton } from '../button/Button'
import type { StatusTone } from '../status-tone'

export type TagProps = {
  children: string
  tone?: StatusTone
  variant?: 'subtle' | 'outline'
} & (
  | { onDismiss?: never; dismissLabel?: never }
  | { onDismiss: () => void; dismissLabel: string }
)

/**
 * 분류나 이미 선택한 값 하나를 표시한다.
 *
 * <!-- canon:selection source=docs/components/tag.md -->
 * ### 언제 쓰나
 * - 주제 분류나 적용된 필터 값을 표시할 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 대상의 상태나 개수는 {@link Badge}, 동작을 실행하는 독립 컨트롤은 {@link Button}을 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 지우기 버튼의 이름은 값과 동작을 함께 설명한다.
 *
 * ### 예시
 * `<Tag>디자인</Tag>`
 */
export function Tag({ children, tone = 'neutral', variant = 'subtle', onDismiss, dismissLabel }: TagProps) {
  if (typeof children !== 'string' || !children.trim()) {
    throw new Error('Tag requires non-empty text children')
  }
  if (onDismiss !== undefined && (typeof onDismiss !== 'function' || typeof dismissLabel !== 'string' || !dismissLabel.trim())) {
    throw new Error('Tag requires onDismiss and a non-empty dismissLabel for removal')
  }
  if (onDismiss === undefined && dismissLabel !== undefined) {
    throw new Error('Tag requires onDismiss when dismissLabel is set')
  }

  return (
    <span className="canon-tag canon-feedback" data-tone={tone} data-variant={variant}>
      {children}
      {onDismiss && <IconButton variant="quiet" size="xs" icon={<XIcon aria-hidden />} aria-label={dismissLabel} onPress={onDismiss} />}
    </span>
  )
}
