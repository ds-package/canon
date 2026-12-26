import { createContext, useContext, useId, type ReactNode } from 'react'
import { Check as CheckIcon } from '@phosphor-icons/react'
import { Checkbox, CheckboxGroup, Radio, RadioGroup } from 'react-aria-components'

type Selection<T> =
  | { value: T; defaultValue?: never; onValueChange: (value: NonNullable<T>) => void }
  | { value?: never; defaultValue?: NonNullable<T>; onValueChange?: (value: NonNullable<T>) => void }

export type SelectableCardGroupProps = {
  children: ReactNode
  disabled?: boolean
} & (
  | { 'aria-label': string; 'aria-labelledby'?: string }
  | { 'aria-label'?: string; 'aria-labelledby': string }
) & (
  | ({ selectionMode: 'single' } & Selection<string | null>)
  | ({ selectionMode: 'multiple' } & Selection<string[]>)
)

const CardSelectionMode = createContext<SelectableCardGroupProps['selectionMode'] | null>(null)

/**
 * 카드 선택지를 모아 단일 또는 다중 선택을 받는다.
 *
 * <!-- canon:selection source=docs/components/selectable-card-group.md -->
 * ### 언제 쓰나
 * - 이름과 보조 설명이 있는 카드 선택지를 하나의 질문 아래에 묶을 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 단순히 한 가지를 켜고 끌 때는 {@link SelectableCard}를 단독으로 씁니다.
 * - 간단한 라디오 선택지를 보여 줄 때는 RadioGroup을 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 묶음 이름과 선택 방식을 지정한다(throw).
 * - 내부 카드마다 묶음 안에서 고유한 value를 지정한다.
 *
 * ### 예시
 * `<SelectableCardGroup selectionMode="single" aria-label="요금제"><SelectableCard value="free">무료</SelectableCard></SelectableCardGroup>`
 */
export function SelectableCardGroup(props: SelectableCardGroupProps) {
  const { selectionMode, children, disabled, 'aria-label': label, 'aria-labelledby': labelledBy } = props
  if (!label?.trim() && !labelledBy?.trim()) {
    throw new Error('SelectableCardGroup requires aria-label or aria-labelledby')
  }
  if (selectionMode !== 'single' && selectionMode !== 'multiple') {
    throw new Error('SelectableCardGroup requires single or multiple selectionMode')
  }
  if (props.value !== undefined && props.defaultValue !== undefined) {
    throw new Error('SelectableCardGroup cannot use value and defaultValue together')
  }
  if (props.value !== undefined && typeof props.onValueChange !== 'function') {
    throw new Error('Controlled SelectableCardGroup requires onValueChange')
  }

  const groupProps = {
    className: 'canon-selectable-card-group',
    isDisabled: disabled,
    'aria-label': label,
    'aria-labelledby': labelledBy,
  }

  return (
    <CardSelectionMode.Provider value={selectionMode}>
      {props.selectionMode === 'single' ? (
        <RadioGroup {...groupProps} value={props.value} defaultValue={props.defaultValue} onChange={props.onValueChange}>
          {children}
        </RadioGroup>
      ) : (
        <CheckboxGroup {...groupProps} value={props.value} defaultValue={props.defaultValue} onChange={props.onValueChange}>
          {children}
        </CheckboxGroup>
      )}
    </CardSelectionMode.Provider>
  )
}

export type SelectableCardProps = {
  children: string
  description?: string
  disabled?: boolean
} & (
  | { value: string; checked?: never; defaultChecked?: never; onCheckedChange?: never }
  | { value?: never; checked: boolean; defaultChecked?: never; onCheckedChange: (checked: boolean) => void }
  | { value?: never; checked?: never; defaultChecked?: boolean; onCheckedChange?: (checked: boolean) => void }
)

/**
 * 카드 면 전체로 선택 상태를 바꾼다.
 *
 * <!-- canon:selection source=docs/components/selectable-card.md -->
 * ### 언제 쓰나
 * - 이름과 보조 설명을 함께 보여 주고 카드 면 전체로 옵션을 선택하게 할 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 선택 상태를 유지할 필요 없이 카드를 눌러 이동하거나 동작을 실행할 때는 {@link ClickableCard}를 씁니다.
 * - 간단한 한 줄 옵션이면 Checkbox를 씁니다.
 * - 여러 카드의 값을 함께 관리할 때는 {@link SelectableCardGroup}으로 묶습니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 묶음 안에서는 value를 지정하고 카드의 선택 상태는 묶음에서 관리한다(throw).
 *
 * ### 예시
 * `<SelectableCard defaultChecked>알림 받기</SelectableCard>`
 */
export function SelectableCard({ children, description, disabled, value, checked, defaultChecked, onCheckedChange }: SelectableCardProps) {
  const mode = useContext(CardSelectionMode)
  const labelId = useId()
  const descriptionId = useId()
  if (mode && (typeof value !== 'string' || !value.trim())) {
    throw new Error('SelectableCard in SelectableCardGroup requires a non-empty value')
  }
  if (mode && (checked !== undefined || defaultChecked !== undefined || onCheckedChange !== undefined)) {
    throw new Error('SelectableCard in SelectableCardGroup cannot set checked, defaultChecked, or onCheckedChange')
  }
  if (!mode && value !== undefined) {
    throw new Error('SelectableCard value requires a SelectableCardGroup')
  }
  if (checked !== undefined && defaultChecked !== undefined) {
    throw new Error('SelectableCard cannot use checked and defaultChecked together')
  }
  if (checked !== undefined && typeof onCheckedChange !== 'function') {
    throw new Error('Controlled SelectableCard requires onCheckedChange')
  }

  const cardProps = {
    className: 'canon-selectable-card',
    isDisabled: disabled,
    'aria-labelledby': description ? labelId : undefined,
    'aria-describedby': description ? descriptionId : undefined,
  }
  const content = ({ isSelected }: { isSelected: boolean }) => (
    <>
      <span className="canon-selectable-card-indicator" aria-hidden="true">
        {mode === 'single' ? (isSelected && <span className="canon-selectable-card-dot" />) : (isSelected && <CheckIcon />)}
      </span>
      <span className="canon-selectable-card-content">
        <span id={description ? labelId : undefined} className="canon-selectable-card-label">{children}</span>
        {description && <span id={descriptionId} className="canon-selectable-card-description">{description}</span>}
      </span>
    </>
  )

  if (mode === 'single' && value !== undefined) {
    return <Radio {...cardProps} value={value} data-selection-mode="single">{content}</Radio>
  }

  return (
    <Checkbox {...cardProps} value={value} isSelected={checked} defaultSelected={defaultChecked} onChange={onCheckedChange}>
      {content}
    </Checkbox>
  )
}
