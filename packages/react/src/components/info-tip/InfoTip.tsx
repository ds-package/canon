import { useRef, useState } from 'react'
import { Info as InfoIcon } from '@phosphor-icons/react'
import { IconButton } from '../button/Button'
import { Popover } from '../popover/Popover'

export interface InfoTipProps {
  children: string
  'aria-label': string
}

/**
 * 정보 아이콘 버튼에 짧은 설명을 연결한다.
 *
 * <!-- canon:selection source=docs/components/info-tip.md -->
 * ### 언제 쓰나
 * - 설정이나 항목 옆에 필요할 때만 읽는 짧은 보충 설명을 붙일 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 기존 버튼의 동작을 보충할 때는 {@link Tooltip}을 씁니다.
 * - 설명 안에 링크나 버튼이 필요하면 {@link Popover}를 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 버튼 이름과 설명에는 비어 있지 않은 텍스트를 지정한다(throw).
 *
 * ### 예시
 * `<InfoTip aria-label="보관 기간 안내">파일을 30일 동안 보관합니다.</InfoTip>`
 */
export function InfoTip({ children, 'aria-label': label }: InfoTipProps) {
  const [open, setOpen] = useState(false)
  const dismissing = useRef(false)

  if (typeof label !== 'string' || !label.trim()) {
    throw new Error('InfoTip requires a non-empty aria-label')
  }
  if (typeof children !== 'string' || !children.trim()) {
    throw new Error('InfoTip requires non-empty text children')
  }

  return (
    <span
      className="canon-info-tip"
      onFocus={(event) => {
        const button = event.target
        if (!button.matches('button')) return
        if (dismissing.current) {
          dismissing.current = false
          return
        }
        // React Aria가 입력 방식에 따른 포커스 상태를 반영한 뒤 확인한다.
        button.ownerDocument.defaultView?.requestAnimationFrame(() => {
          if (button === button.ownerDocument.activeElement && button.hasAttribute('data-focus-visible')) {
            setOpen(true)
          }
        })
      }}
    >
      <Popover
        open={open}
        onOpenChange={(next) => {
          // 닫히면서 돌아오는 포커스로 패널을 다시 열지 않는다.
          dismissing.current = !next
          setOpen(next)
        }}
        trigger={<IconButton aria-label={label} icon={<InfoIcon />} variant="quiet" size="sm" shape="round" />}
      >
        <span className="canon-info-tip-content">{children}</span>
      </Popover>
    </span>
  )
}
