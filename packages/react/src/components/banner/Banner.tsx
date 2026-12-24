'use client'

import type { ReactNode } from 'react'
import { X as XIcon } from '@phosphor-icons/react'

import type { StatusTone } from '../status-tone'
import { IconButton } from '../button/Button'

export type BannerProps = {
  children: ReactNode
  tone?: StatusTone
  urgent?: boolean
} & (
  | { onDismiss?: never; dismissLabel?: never }
  | { onDismiss: () => void; dismissLabel: string }
)

/**
 * 페이지나 영역에 계속 남는 안내를 표시한다.
 *
 * <!-- canon:selection source=docs/components/banner.md -->
 * ### 언제 쓰나
 * - 서비스 이용 제한이나 페이지 단위의 안내를 지속적으로 표시할 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 동작의 짧은 결과는 {@link ToastProvider}, 대상 옆의 짧은 상태는 {@link Badge}, 진행 중 표시는 {@link Spinner}를 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 닫기 버튼을 제공하면 닫기 요청을 처리하는 쪽에서 Banner를 제거한다.
 *
 * ### 예시
 * `<Banner tone="notice">보고서 내보내기가 일시 중단됩니다.</Banner>`
 */
export function Banner({ children, tone = 'informative', urgent = false, onDismiss, dismissLabel }: BannerProps) {
  return (
    <div className="canon-banner canon-feedback" data-tone={tone}>
      <div className="canon-feedback-content" role={urgent ? 'alert' : 'status'}>{children}</div>
      {onDismiss && <IconButton variant="quiet" size="sm" icon={<XIcon aria-hidden />} aria-label={dismissLabel} onPress={onDismiss} />}
    </div>
  )
}
