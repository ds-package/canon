'use client'

import { CaretDown as CaretDownIcon } from '@phosphor-icons/react'
import { Button, ComboBox as AriaComboBox, FieldError, Input, Label, ListBox, Popover, Text } from 'react-aria-components'

import type { SelectProps } from '../select/Select'

export type ComboBoxProps = Pick<SelectProps, 'children' | 'description' | 'errorMessage' | 'disabled' | 'required' | 'invalid' | 'name' | 'placeholder'> & {
  label: string
  emptyMessage: string
} & (
  | { value: string | null; defaultValue?: never; onValueChange: (value: string | null) => void }
  | { value?: never; defaultValue?: string | null; onValueChange?: (value: string | null) => void }
)

/**
 * 입력으로 목록을 좁혀 항목 하나를 고른다.
 *
 * <!-- canon:selection source=docs/components/combo-box.md -->
 * ### 언제 쓰나
 * - 입력으로 후보를 좁혀 정해진 값을 선택할 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 검색이 필요 없는 고정 목록에는 Select를, 명령을 실행하는 목록에는 {@link Menu}를 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 자식은 SelectItem으로 구성한다. 입력한 검색어는 제출 값으로 쓰지 않는다.
 *
 * ### 예시
 * `<ComboBox label="과일" emptyMessage="검색 결과가 없습니다."><SelectItem id="apple">사과</SelectItem></ComboBox>`
 */
export function ComboBox({
  children, label, description, errorMessage, disabled, required, invalid, name, placeholder, emptyMessage,
  value, defaultValue, onValueChange,
}: ComboBoxProps) {
  if (typeof label !== 'string' || !label.trim()) {
    throw new Error('ComboBox requires a visible label')
  }
  if (typeof emptyMessage !== "string" || !emptyMessage.trim()) {
    throw new Error('ComboBox requires a non-empty emptyMessage')
  }
  if (invalid && (errorMessage == null || typeof errorMessage === 'boolean' ||
    (typeof errorMessage === 'string' && !errorMessage.trim()))) {
    throw new Error('ComboBox requires errorMessage when invalid is true')
  }
  if (value !== undefined && defaultValue !== undefined) {
    throw new Error('ComboBox cannot use value and defaultValue together')
  }
  if (value !== undefined && typeof onValueChange !== 'function') {
    throw new Error('Controlled ComboBox requires onValueChange')
  }
  const selectedKey = value !== undefined ? value : defaultValue
  if (selectedKey != null && (typeof selectedKey !== 'string' || !selectedKey.trim())) {
    throw new Error('ComboBox requires a single non-empty string key or null')
  }

  return (
    <AriaComboBox
      className="canon-combo-box canon-text-field"
      isDisabled={disabled}
      isRequired={required}
      isInvalid={invalid}
      name={name}
      value={value}
      defaultValue={defaultValue}
      onChange={(nextValue) => onValueChange?.(nextValue as string | null)}
      allowsEmptyCollection
    >
      <Label className="canon-text-field-label">{label}</Label>
      <div className="canon-combo-box-control">
        <Input className="canon-text-field-input" data-size="md" placeholder={placeholder} />
        <Button className="canon-combo-box-trigger canon-button canon-icon-button" data-variant="quiet" data-size="xs">
          <CaretDownIcon className="canon-select-caret" aria-hidden />
        </Button>
      </div>
      {description && <Text className="canon-text-field-description" slot="description">{description}</Text>}
      <FieldError className="canon-text-field-error">{errorMessage}</FieldError>
      <Popover className="canon-select-popover">
        <ListBox
          className="canon-select-listbox"
          renderEmptyState={() => <div className="canon-combo-box-empty" role="status">{emptyMessage}</div>}
        >
          {children}
        </ListBox>
      </Popover>
    </AriaComboBox>
  )
}
