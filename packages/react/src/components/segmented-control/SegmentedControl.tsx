import type { ReactNode } from 'react'
import { RadioButton, RadioField, RadioGroup as AriaRadioGroup } from 'react-aria-components'
import { getOptionValues } from '../selection-children'

type GroupLabel =
  | { 'aria-label': string; 'aria-labelledby'?: string }
  | { 'aria-label'?: string; 'aria-labelledby': string }

export type SegmentedControlProps = GroupLabel & {
  children: ReactNode
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
} & (
  | { value: string | null; defaultValue?: never; onValueChange: (value: string) => void }
  | { value?: never; defaultValue?: string; onValueChange?: (value: string) => void }
)

export interface SegmentedControlOptionProps {
  value: string
  children: string
  disabled?: boolean
}

/**
 * 한 줄의 선택지에서 값 하나를 고른다.
 *
 * <!-- canon:selection source=docs/components/segmented-control.md -->
 * ### 언제 쓰나
 * - 보기 방식이나 필터처럼 서로 배타적인 값 몇 개를 바로 비교하고 고를 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 같은 위치에서 내용 패널을 전환하면 {@link Tabs}를 씁니다.
 * - 한 기능을 독립적으로 켜고 끄면 {@link ToggleButton}을 씁니다.
 * - 선택지마다 설명이 길면 RadioGroup을 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 자식은 {@link SegmentedControlOption} 하나 이상이며 `value`가 겹치면 안 된다(throw).
 * - 그룹 이름으로 비어 있지 않은 `aria-label` 또는 `aria-labelledby`를 지정한다(throw).
 * - `value`와 `defaultValue`는 함께 쓸 수 없다(throw). 제어 방식의 `value`에는 `onValueChange`가 필요하다(throw).
 *
 * ### 예시
 * ```tsx
 * <SegmentedControl aria-label="보기 방식" defaultValue="grid">
 *   <SegmentedControlOption value="grid">격자</SegmentedControlOption>
 *   <SegmentedControlOption value="list">목록</SegmentedControlOption>
 * </SegmentedControl>
 * ```
 */
export function SegmentedControl({
  children,
  size = 'md',
  disabled,
  value,
  defaultValue,
  onValueChange,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
}: SegmentedControlProps) {
  if (!ariaLabel?.trim() && !ariaLabelledBy?.trim()) {
    throw new Error('SegmentedControl requires aria-label or aria-labelledby')
  }
  if (value !== undefined && defaultValue !== undefined) {
    throw new Error('SegmentedControl cannot use value and defaultValue together')
  }
  if (value !== undefined && typeof onValueChange !== 'function') {
    throw new Error('Controlled SegmentedControl requires onValueChange')
  }
  const values = getOptionValues(
    children,
    SegmentedControlOption,
    'SegmentedControl children must be SegmentedControlOption elements',
  )
  if (values.length === 0) {
    throw new Error('SegmentedControl requires at least one SegmentedControlOption')
  }
  if (new Set(values).size !== values.length) {
    throw new Error('SegmentedControl option values must be unique')
  }

  return (
    <AriaRadioGroup
      className="canon-segmented-control"
      data-size={size}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      orientation="horizontal"
      isDisabled={disabled}
      value={value}
      defaultValue={defaultValue}
      onChange={onValueChange}
    >
      {children}
    </AriaRadioGroup>
  )
}

/**
 * SegmentedControl에서 선택할 수 있는 값 하나다.
 *
 * ### 제약
 * - `value`는 그룹에서 고유한 문자열이고 `children`은 보이는 이름이다. 둘 다 비어 있으면 안 된다(throw).
 */
export function SegmentedControlOption({ value, children, disabled }: SegmentedControlOptionProps) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error('SegmentedControlOption requires a non-empty string value')
  }
  if (typeof children !== 'string' || !children.trim()) {
    throw new Error('SegmentedControlOption requires a visible label')
  }

  return (
    <RadioField value={value} isDisabled={disabled}>
      <RadioButton className="canon-segmented-control-option">{children}</RadioButton>
    </RadioField>
  )
}
