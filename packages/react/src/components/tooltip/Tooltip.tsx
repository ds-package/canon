import { cloneElement, useContext, type ReactElement } from 'react'
import { Tooltip as AriaTooltip, TooltipContext, TooltipTrigger, TooltipTriggerStateContext } from 'react-aria-components'
import { renderOverlayTrigger, type OverlayTriggerElement } from '../overlay-trigger'
import { ToggleButton, type ToggleButtonProps } from '../toggle-button/ToggleButton'

export interface TooltipProps {
  trigger: OverlayTriggerElement | ReactElement<ToggleButtonProps, typeof ToggleButton>
  children: string
}

function DescribedTrigger({ trigger }: Pick<TooltipProps, 'trigger'>) {
  const tooltip = useContext(TooltipContext)
  const state = useContext(TooltipTriggerStateContext)
  if (trigger?.type === ToggleButton) return trigger

  const overlayTrigger = trigger as OverlayTriggerElement
  const description = overlayTrigger?.props?.['aria-describedby']

  if (description && state?.isOpen && tooltip && 'id' in tooltip && tooltip.id) {
    return renderOverlayTrigger(cloneElement(overlayTrigger, {
      'aria-describedby': `${description} ${tooltip.id}`,
    }) as OverlayTriggerElement)
  }
  return renderOverlayTrigger(overlayTrigger)
}

/**
 * 버튼에 연결된 짧은 보충 설명을 보여 준다.
 *
 * <!-- canon:selection source=docs/components/tooltip.md -->
 * ### 언제 쓰나
 * - 버튼의 결과나 맥락을 한 문장으로 보충할 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 내용 안에 링크나 버튼이 필요하면 {@link Popover}를 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - trigger는 native button, Canon Button, IconButton 또는 ToggleButton이다.
 * - 설명은 비어 있지 않은 텍스트만 받는다.
 *
 * ### 예시
 * ```tsx
 * <Tooltip trigger={<Button>링크 복사</Button>}>클립보드에 복사합니다.</Tooltip>
 * ```
 */
export function Tooltip({ trigger, children }: TooltipProps) {
  if (typeof children !== 'string' || !children.trim()) {
    throw new Error('Tooltip requires non-empty text children')
  }
  // shortcut: React Aria의 내부 top-layer 속성에 의존한다. 모달 안에서 Tooltip이 기본으로 노출되면 제거한다.
  return (
    <TooltipTrigger>
      <DescribedTrigger trigger={trigger} />
      <AriaTooltip className="canon-tooltip" data-react-aria-top-layer>
        {({ state }) => (
          <span
            className="canon-tooltip-content"
            onPointerEnter={() => state.open(true)}
            onPointerLeave={() => state.close(false)}
          >
            {children}
          </span>
        )}
      </AriaTooltip>
    </TooltipTrigger>
  )
}
