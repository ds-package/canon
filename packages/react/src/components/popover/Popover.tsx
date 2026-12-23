import { useContext, useEffect, type ReactNode } from 'react'
import { Dialog as AriaDialog, DialogTrigger, OverlayTriggerStateContext, Popover as AriaPopover, PopoverContext } from 'react-aria-components'
import { renderOverlayTrigger, validateOverlayOpenState, type OverlayOpenState, type OverlayTriggerElement } from '../overlay-trigger'

export type PopoverProps = OverlayOpenState & {
  trigger: OverlayTriggerElement
  children: ReactNode
  'aria-label'?: string
}

function PopoverPanel({ children, 'aria-label': ariaLabel }: Pick<PopoverProps, 'children' | 'aria-label'>) {
  // shortcut: React Aria context의 triggerRef에 의존한다. 열린 상태로 시작한 팝오버도 포커스를 복원하면 제거한다.
  const popoverContext = useContext(PopoverContext)
  const triggerRef = popoverContext && 'triggerRef' in popoverContext ? popoverContext.triggerRef : undefined
  const isOpen = useContext(OverlayTriggerStateContext)?.isOpen

  useEffect(() => {
    if (!isOpen || !triggerRef) return
    return () => {
      const trigger = triggerRef.current
      const view = trigger?.ownerDocument.defaultView
      if (!view || !(trigger instanceof view.HTMLButtonElement)) return
      // 처음부터 열려 있으면 React Aria가 복원할 이전 포커스가 없을 수 있다.
      view.requestAnimationFrame(() => {
        const { activeElement, body } = trigger.ownerDocument
        if (trigger.isConnected && trigger.getAttribute('aria-expanded') === 'false' && activeElement === body) {
          trigger.focus()
        }
      })
    }
  }, [isOpen, triggerRef])

  return (
    <AriaPopover className="canon-popover" placement="bottom start">
      <AriaDialog className="canon-popover-content" aria-label={ariaLabel}>
        {children}
      </AriaDialog>
    </AriaPopover>
  )
}

/**
 * 버튼에 연결된 패널을 열어 짧은 작업이나 보충 정보를 보여 준다.
 *
 * <!-- canon:selection source=docs/components/popover.md -->
 * ### 언제 쓰나
 * - 버튼 옆에서 짧은 설정을 바꾸거나 보충 정보를 확인할 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 실행할 명령만 모으면 {@link Menu}를 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - trigger는 native button, Canon Button 또는 IconButton이다.
 * - 패널의 이름은 기본적으로 trigger에서 가져온다.
 * - 인접한 곳에 열리며 Escape 또는 바깥 클릭으로 닫힌다.
 *
 * ### 예시
 * ```tsx
 * <Popover trigger={<Button>공유 설정</Button>}>
 *   <Checkbox>링크를 가진 사람에게 공개</Checkbox>
 * </Popover>
 * ```
 */
export function Popover({ trigger, children, 'aria-label': ariaLabel, ...state }: PopoverProps) {
  validateOverlayOpenState('Popover', state)
  return (
    <DialogTrigger isOpen={state.open} defaultOpen={state.defaultOpen} onOpenChange={state.onOpenChange}>
      {renderOverlayTrigger(trigger)}
      <PopoverPanel aria-label={ariaLabel}>{children}</PopoverPanel>
    </DialogTrigger>
  )
}
