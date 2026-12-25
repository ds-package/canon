import { ToggleButton as AriaToggleButton } from 'react-aria-components'

interface ToggleButtonBaseProps {
  children: string
  value?: string
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
}

export type ToggleButtonProps = ToggleButtonBaseProps & (
  | { checked: boolean; defaultChecked?: never; onCheckedChange: (checked: boolean) => void }
  | { checked?: never; defaultChecked?: boolean; onCheckedChange?: (checked: boolean) => void }
)

/**
 * 버튼 하나의 켜짐과 꺼짐을 바꾼다.
 *
 * <!-- canon:selection source=docs/components/toggle-button.md -->
 * ### 언제 쓰나
 * - 편집 도구에서 격자 보기처럼 한 기능의 켜짐 상태를 유지하는 버튼에 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 현재 화면에서 일회성 동작을 실행하면 {@link Button}을 씁니다.
 * - 여러 기능을 한 묶음에서 독립적으로 켜고 끌 때는 {@link ToggleButtonGroup}을 씁니다.
 * - 여러 값 중 하나를 고르면 {@link SegmentedControl}을 씁니다.
 * - 같은 위치에서 내용 패널을 전환하면 {@link Tabs}를 씁니다.
 * - 환경 설정에서 상태를 켜고 끄면 Switch를 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - ToggleButtonGroup 안에서는 고유한 `value`를 지정한다.
 * - `children`은 비어 있지 않은 보이는 이름이다(throw). 켜짐과 꺼짐에서 같은 이름을 쓴다.
 * - `checked`와 `defaultChecked`는 함께 쓸 수 없다(throw). 제어 방식의 `checked`에는 `onCheckedChange`가 필요하다(throw).
 *
 * ### 예시
 * ```tsx
 * <ToggleButton defaultChecked>격자 표시</ToggleButton>
 * ```
 */
export function ToggleButton({
  children,
  size = 'md',
  disabled,
  checked,
  defaultChecked,
  onCheckedChange,
}: ToggleButtonProps) {
  if (typeof children !== 'string' || !children.trim()) {
    throw new Error('ToggleButton requires a visible label')
  }
  if (checked !== undefined && defaultChecked !== undefined) {
    throw new Error('ToggleButton cannot use checked and defaultChecked together')
  }
  if (checked !== undefined && typeof onCheckedChange !== 'function') {
    throw new Error('Controlled ToggleButton requires onCheckedChange')
  }

  return (
    <AriaToggleButton
      className="canon-button canon-toggle-button"
      data-variant="secondary"
      data-size={size}
      isDisabled={disabled}
      isSelected={checked}
      defaultSelected={defaultChecked}
      onChange={onCheckedChange}
    >
      {children}
    </AriaToggleButton>
  )
}
