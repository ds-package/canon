import { cloneElement, isValidElement, useState } from 'react'
import type { ButtonGroupProps } from '../button-group/ButtonGroup'
import { unwrapFragments } from '../selection-children'
import type { ToggleButtonProps } from '../toggle-button/ToggleButton'

export type ToggleButtonGroupProps = ButtonGroupProps & {
  values: readonly string[]
} & (
  | { value: readonly string[]; defaultValue?: never; onValueChange: (value: string[]) => void }
  | { value?: never; defaultValue?: readonly string[]; onValueChange?: (value: string[]) => void }
)

/**
 * 여러 토글의 선택 상태를 한 묶음에서 관리한다.
 *
 * <!-- canon:selection source=docs/components/toggle-button-group.md -->
 * ### 언제 쓰나
 * - 편집 도구에서 여러 표시 옵션을 독립적으로 켜고 끌 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 하나만 고를 때는 {@link SegmentedControl}을 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 그룹 이름과 자식 순서에 맞춘 고유한 values가 필요하다.
 * - value와 defaultValue는 함께 쓸 수 없으며 value에는 onValueChange가 필요하다.
 *
 * ### 예시
 * `<ToggleButtonGroup aria-label="표시 옵션" values={['grid']}><ToggleButton>격자</ToggleButton></ToggleButtonGroup>`
 */
export function ToggleButtonGroup({
  children,
  values,
  value,
  defaultValue,
  onValueChange,
  'aria-label': label,
  'aria-labelledby': labelledBy,
}: ToggleButtonGroupProps) {
  const [selected, setSelected] = useState<readonly string[]>(defaultValue ?? [])
  if (!label?.trim() && !labelledBy?.trim()) {
    throw new Error('ToggleButtonGroup requires aria-label or aria-labelledby')
  }
  if (value !== undefined && defaultValue !== undefined) {
    throw new Error('ToggleButtonGroup cannot use value and defaultValue together')
  }
  if (value !== undefined && typeof onValueChange !== 'function') {
    throw new Error('Controlled ToggleButtonGroup requires onValueChange')
  }
  const buttons = unwrapFragments(children)
  if (!Array.isArray(values) || values.length !== buttons.length || !values.length ||
      new Set(values).size !== values.length || values.some((key) => typeof key !== 'string' || !key.trim())) {
    throw new Error('ToggleButtonGroup requires one unique non-empty value per child')
  }

  const current = value ?? selected
  return (
    <div className="canon-toggle-button-group" role="group" aria-label={label} aria-labelledby={labelledBy}>
      {buttons.map((button, index) => {
        const key = values[index]
        if (!isValidElement<ToggleButtonProps>(button)) return button
        return cloneElement(button, {
          key,
          checked: current.includes(key),
          defaultChecked: undefined,
          onCheckedChange: (checked: boolean) => {
            const next = values.filter((item) => item === key ? checked : current.includes(item))
            if (value === undefined) setSelected(next)
            onValueChange?.(next)
          },
        })
      })}
    </div>
  )
}
