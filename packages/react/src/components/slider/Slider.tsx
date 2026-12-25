'use client'

import { useLayoutEffect, useRef, useState } from 'react'

import { Field, type FieldProps } from '../field/Field'

export type SliderProps = Pick<FieldProps, 'label' | 'description' | 'errorMessage' | 'invalid' | 'disabled'> & {
  minValue?: number
  maxValue?: number
  step?: number
  name?: string
} & (
  | { value: number; defaultValue?: never; onValueChange: (value: number) => void }
  | { value?: never; defaultValue?: number; onValueChange?: (value: number) => void }
)

/**
 * 범위 안의 숫자 하나를 고르는 입력이다.
 *
 * <!-- canon:selection source=docs/components/slider.md -->
 * ### 언제 쓰나
 * - 음량처럼 최솟값과 최댓값 사이에서 값을 조절할 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 숫자를 직접 입력하거나 값을 세밀하게 편집할 때는 NumberField를 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 값은 유한한 숫자 하나이며 최솟값과 최댓값 사이에 있어야 한다.
 *
 * ### 예시
 * `<Slider label="볼륨" defaultValue={50} />`
 */
export function Slider({
  label, description, errorMessage, invalid, disabled,
  minValue = 0, maxValue = 100, step = 1, name, value, defaultValue, onValueChange,
}: SliderProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [displayValue, setDisplayValue] = useState(value ?? defaultValue ?? minValue / 2 + maxValue / 2)

  useLayoutEffect(() => {
    const input = inputRef.current!
    const form = input.form
    const syncValue = () => setDisplayValue(input.valueAsNumber)
    const onReset = () => queueMicrotask(syncValue)
    syncValue()
    form?.addEventListener('reset', onReset)
    return () => form?.removeEventListener('reset', onReset)
  })

  if (label == null || typeof label === "boolean" || (typeof label === "string" && !label.trim())) {
    throw new Error('Slider requires a visible label')
  }
  if (![minValue, maxValue, step].every(Number.isFinite) || minValue >= maxValue || step <= 0) {
    throw new Error('Slider requires finite bounds with minValue below maxValue and a positive step')
  }
  if (value !== undefined && defaultValue !== undefined) {
    throw new Error('Slider cannot use value and defaultValue together')
  }
  if (value !== undefined && typeof onValueChange !== 'function') {
    throw new Error('Controlled Slider requires onValueChange')
  }
  const suppliedValue = value !== undefined ? value : defaultValue
  if (suppliedValue !== undefined && (!Number.isFinite(suppliedValue) || suppliedValue < minValue || suppliedValue > maxValue)) {
    throw new Error('Slider requires a single finite value within its bounds')
  }

  return (
    <div className="canon-slider-field">
      <Field label={label} description={description} errorMessage={errorMessage} invalid={invalid} disabled={disabled}>
        {(props) => (
          <>
            <output className="canon-slider-value" htmlFor={props.id}>{displayValue}</output>
            <input
              ref={inputRef}
              {...props}
              className="canon-slider"
              data-disabled={disabled || undefined}
              data-invalid={invalid || undefined}
              type="range"
              min={minValue}
              max={maxValue}
              step={step}
              name={name}
              value={value}
              defaultValue={defaultValue}
              onChange={(event) => {
                const nextValue = event.currentTarget.valueAsNumber
                if (value === undefined) setDisplayValue(nextValue)
                onValueChange?.(nextValue)
              }}
            />
          </>
        )}
      </Field>
    </div>
  )
}
