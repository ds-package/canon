'use client'

import { useId } from 'react'
import { Check as CheckIcon } from '@phosphor-icons/react'

export interface StepperProps {
  label: string
  items: readonly string[]
  current: string
  completeLabel: string
}

/**
 * 순서가 있는 단계와 현재 위치를 표시한다.
 *
 * <!-- canon:selection source=docs/components/stepper.md -->
 * ### 언제 쓰나
 * - 주문이나 가입 과정에서 이미 지난 단계와 현재 위치, 남은 단계를 보여 줄 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 사용자가 패널을 바꿀 때는 {@link Tabs}, 페이지 계층을 따라 이동할 때는 {@link Breadcrumb}을 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 단계 이름은 목록 안에서 고유하며 현재 단계와 일치하는 항목이 있어야 한다.
 *
 * ### 예시
 * `<Stepper label="주문 단계" items={['장바구니', '배송', '결제']} current="배송" completeLabel="완료" />`
 */
export function Stepper({ label, items, current, completeLabel }: StepperProps) {
  const id = useId()
  if (typeof label !== 'string' || !label.trim()) {
    throw new Error('Stepper requires a visible label')
  }
  if (typeof completeLabel !== "string" || !completeLabel.trim()) {
    throw new Error('Stepper requires a non-empty completeLabel')
  }
  if (!Array.isArray(items) || items.some((item) => typeof item !== 'string' || !item.trim()) || new Set(items).size !== items.length) {
    throw new Error('Stepper requires unique non-empty step names')
  }
  const currentIndex = items.indexOf(current)
  if (currentIndex === -1) {
    throw new Error('Stepper requires current to match a step')
  }

  return (
    <div className="canon-stepper">
      <span id={id} className="canon-field-label">{label}</span>
      <ol className="canon-stepper-list" aria-labelledby={id} role="list">
        {items.map((item, index) => (
          <li key={item}
            className="canon-stepper-item"
            aria-labelledby={index < currentIndex ? `${id}-step-${index} ${id}-status-${index}` : undefined}
            aria-current={index === currentIndex ? 'step' : undefined}
            data-state={index < currentIndex ? 'complete' : index === currentIndex ? 'current' : 'upcoming'}
          >
            <span className="canon-stepper-marker" aria-hidden>
              {index < currentIndex ? <CheckIcon aria-hidden /> : index + 1}
            </span>
            <span id={`${id}-step-${index}`}>{item}</span>
            {index < currentIndex && (
              <span className="canon-stepper-complete-label" id={`${id}-status-${index}`}>{completeLabel}</span>
            )}
          </li>
        ))}
      </ol>
    </div>
  )
}
