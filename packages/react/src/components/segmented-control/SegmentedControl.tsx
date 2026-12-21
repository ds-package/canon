import { ToggleButton, ToggleButtonGroup } from 'react-aria-components'

export interface SegmentedControlItem {
  id: string
  label: string
}

export interface SegmentedControlProps {
  /** 무엇을 고르는지 알리는 이름이다. 화면에는 보이지 않는다. */
  'aria-label': string
  items: SegmentedControlItem[]
  /** 고른 항목의 `id`다. */
  value: string
  onValueChange: (id: string) => void
}

/**
 * 적은 수의 보기나 값 가운데 하나를 바로 고르는 컨트롤이다. 한 면 안에서 고른 쪽만 떠오른다.
 *
 * ### 제약
 * - `aria-label`은 비어 있지 않은 텍스트여야 한다(throw).
 * - `items`는 둘 이상이고 `id`가 서로 달라야 하며, `value`는 그중 하나여야 한다(throw).
 * - 늘 하나가 골라져 있다. 고른 것을 다시 눌러도 비지 않는다.
 * - 항목이 넷을 넘으면 이름이 잘린다.
 * - 항목의 너비는 모두 같다. 이름은 짧은 텍스트로 쓴다.
 *
 * ### 예시
 * ```tsx
 * <SegmentedControl aria-label="보기" items={[{ id: 'month', label: '달' }, { id: 'list', label: '목록' }]} value={view} onValueChange={setView} />
 * ```
 */
export function SegmentedControl({ 'aria-label': ariaLabel, items, value, onValueChange }: SegmentedControlProps) {
  if (typeof ariaLabel !== 'string' || !ariaLabel.trim()) {
    throw new Error('SegmentedControl requires an aria-label')
  }
  if (items.length < 2 || new Set(items.map(({ id }) => id)).size !== items.length) {
    throw new Error('SegmentedControl requires two or more items with unique ids')
  }
  const selected = items.findIndex(({ id }) => id === value)
  if (selected === -1) {
    throw new Error('SegmentedControl value must be the id of one of its items')
  }

  return (
    <ToggleButtonGroup
      className="canon-segmented-control"
      aria-label={ariaLabel}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={[value]}
      // 고른 항목을 다시 눌러도 React Aria는 같은 key를 알린다. 값이 바뀔 때만 알린다.
      onSelectionChange={(keys) => {
        const [next] = keys
        if (next !== undefined && next !== value) onValueChange(String(next))
      }}
    >
      <span
        className="canon-segmented-control-thumb"
        aria-hidden
        style={{ width: `calc((100% - 2 * var(--spacing-025)) / ${items.length})`, transform: `translateX(${selected * 100}%)` }}
      />
      {items.map(({ id, label }) => (
        <ToggleButton key={id} id={id} className="canon-segmented-control-item">{label}</ToggleButton>
      ))}
    </ToggleButtonGroup>
  )
}
