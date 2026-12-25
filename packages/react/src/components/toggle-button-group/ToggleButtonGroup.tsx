import { createContext, useState, type ReactNode } from 'react'

export const ToggleButtonGroupContext = createContext<{
  value: readonly string[]
  onCheckedChange: (key: string, checked: boolean) => void
} | null>(null)

export type ToggleButtonGroupProps = { children: ReactNode } & (
  | { 'aria-label': string; 'aria-labelledby'?: string }
  | { 'aria-label'?: string; 'aria-labelledby': string }
) & (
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
 * - 동작을 실행하는 버튼을 붙일 때는 {@link ButtonGroup}을 씁니다.
 * - 하나만 고를 때는 {@link SegmentedControl}을 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 그룹 이름이 필요하다(throw).
 * - 묶음 안의 ToggleButton마다 비어 있지 않은 value를 지정한다(throw). 값은 묶음 안에서 겹치지 않게 한다.
 * - value와 defaultValue는 함께 쓸 수 없으며 value에는 onValueChange가 필요하다.
 *
 * ### 예시
 * `<ToggleButtonGroup aria-label="표시 옵션"><ToggleButton value="grid">격자</ToggleButton></ToggleButtonGroup>`
 */
export function ToggleButtonGroup({
  children,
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
  const current = value ?? selected

  function changeChecked(key: string, checked: boolean) {
    if (current.includes(key) === checked) return
    const next = checked ? [...current, key] : current.filter((item) => item !== key)
    if (value === undefined) setSelected(next)
    onValueChange?.(next)
  }

  return (
    <div className="canon-toggle-button-group" role="group" aria-label={label} aria-labelledby={labelledBy}>
      <ToggleButtonGroupContext.Provider value={{ value: current, onCheckedChange: changeChecked }}>
        {children}
      </ToggleButtonGroupContext.Provider>
    </div>
  )
}
