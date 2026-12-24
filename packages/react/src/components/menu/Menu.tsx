import { Children, isValidElement, type ReactElement } from 'react'
import { Menu as AriaMenu, MenuItem as AriaMenuItem, MenuTrigger, Popover as AriaPopover } from 'react-aria-components'
import { renderOverlayTrigger, validateOverlayOpenState, type OverlayOpenState, type OverlayTriggerElement } from '../overlay-trigger'

type MenuChild = ReactElement<MenuItemProps, typeof MenuItem> | null | false

export type MenuProps = OverlayOpenState & {
  trigger: OverlayTriggerElement
  children: MenuChild | readonly MenuChild[]
}

/**
 * 버튼을 눌러 열고 한 항목을 골라 실행하는 명령 목록이다.
 *
 * <!-- canon:selection source=docs/components/menu.md -->
 * ### 언제 쓰나
 * - 더보기처럼 관련 명령을 한 버튼으로 열어 실행할 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 검색 입력과 보조 버튼이 있으면 {@link Popover}를 씁니다.
 * - 정해진 선택지 중 하나를 골라 값으로 저장할 때는 Select를 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - trigger는 native button, Canon Button 또는 IconButton이다.
 * - 자식은 MenuItem으로 구성한다.
 *
 * ### 예시
 * ```tsx
 * <Menu trigger={<Button>문서 작업</Button>}>
 *   <MenuItem id="duplicate" onPress={duplicate}>복제</MenuItem>
 * </Menu>
 * ```
 */
export function Menu({ trigger, children, ...state }: MenuProps) {
  validateOverlayOpenState('Menu', state)
  const items = Children.toArray(children)
  if (items.some((item) => !isValidElement(item) || item.type !== MenuItem)) {
    throw new Error('Menu only accepts direct MenuItem children')
  }
  return (
    <MenuTrigger isOpen={state.open} defaultOpen={state.defaultOpen} onOpenChange={state.onOpenChange}>
      {renderOverlayTrigger(trigger)}
      <AriaPopover className="canon-menu-popover" placement="bottom start">
        <AriaMenu className="canon-menu" shouldFocusWrap>{items}</AriaMenu>
      </AriaPopover>
    </MenuTrigger>
  )
}

export interface MenuItemProps {
  id: string
  children: string
  disabled?: boolean
  onPress?: () => void
}

/**
 * {@link Menu}에서 실행할 명령 하나다.
 *
 * ### 제약
 * - 비어 있지 않은 고유 `id`가 필요하다.
 * - label은 비어 있지 않은 텍스트만 받는다.
 */
export function MenuItem({ id, children, disabled, onPress }: MenuItemProps) {
  if (typeof id !== 'string' || !id.trim()) {
    throw new Error('MenuItem requires a non-empty string id')
  }
  if (typeof children !== 'string' || !children.trim()) {
    throw new Error('MenuItem requires non-empty text children')
  }
  return (
    <AriaMenuItem
      id={id}
      className="canon-menu-item"
      textValue={children}
      isDisabled={disabled}
      onAction={onPress}
    >
      {children}
    </AriaMenuItem>
  )
}
