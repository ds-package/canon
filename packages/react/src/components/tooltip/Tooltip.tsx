import { Tooltip as AriaTooltip, TooltipTrigger } from 'react-aria-components'
import { renderOverlayTrigger, type OverlayTriggerElement } from '../overlay-trigger'

export interface TooltipProps {
  trigger: OverlayTriggerElement
  children: string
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
 * - trigger는 native button, Canon Button 또는 IconButton이다.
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
  return (
    <TooltipTrigger>
      {renderOverlayTrigger(trigger)}
      {/* 모달 안의 트리거가 참조하는 설명을 React Aria의 숨김 처리에서 제외한다. */}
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
