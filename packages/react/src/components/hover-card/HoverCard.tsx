import { cloneElement, useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ComponentProps, type ReactElement, type ReactNode } from 'react'
import { Popover as AriaPopover } from 'react-aria-components'

export interface HoverCardProps {
  trigger: ReactElement<ComponentProps<'a'> & { href: string }, 'a'>
  children: ReactNode
}

// React Aria Tooltip 기본값과 같은 숫자다.
const openDelay = 1500
const closeDelay = 500

/**
 * 링크에 포인터나 키보드 포커스를 두면 보충 내용을 미리 보여 준다.
 *
 * <!-- canon:selection source=docs/components/hover-card.md -->
 * ### 언제 쓰나
 * - 링크의 목적지에 관한 보충 내용을 현재 위치에서 미리 확인할 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 버튼에 짧은 글자 설명을 붙일 때는 {@link Tooltip}을 씁니다.
 * - 눌러서 여는 면이 필요하면 {@link Popover} 또는 {@link InfoTip}을 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - trigger에는 href가 있는 HTML a 요소를 사용한다.
 * - position이 있는 overflow: hidden 조상 안에서는 카드가 잘린다.
 * - 터치에서는 링크 자체의 동작만 제공하므로 미리 보기 안에만 필요한 정보나 동작을 두지 않는다.
 *
 * ### 예시
 * `<HoverCard trigger={<a href="/reports">보고서</a>}>분기별 요약</HoverCard>`
 */
export function HoverCard({ trigger, children }: HoverCardProps) {
  const id = useId()
  const root = useRef<HTMLSpanElement>(null)
  const anchor = useRef<HTMLSpanElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const triggerFocus = useRef<HTMLElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const hovered = useRef(false)
  const keyboardFocus = useRef(false)
  const focusFrame = useRef<number>(undefined)
  const pressedWithPointer = useRef(false)
  const [open, setOpen] = useState(false)

  useEffect(() => () => {
    clearTimeout(timer.current)
    if (focusFrame.current !== undefined) cancelAnimationFrame(focusFrame.current)
  }, [])

  function closeOnEscape(event: KeyboardEvent | ReactKeyboardEvent) {
    if (event.key !== 'Escape' || event.defaultPrevented) return
    event.preventDefault()
    event.stopPropagation()
    clearTimeout(timer.current)
    keyboardFocus.current = false
    if (panel.current?.contains(panel.current.ownerDocument.activeElement)) triggerFocus.current?.focus()
    setOpen(false)
  }

  useEffect(() => {
    if (!open || !root.current) return
    const document = root.current.ownerDocument
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [open])

  if (trigger.type !== 'a') throw new Error('HoverCard requires an HTML anchor trigger')
  if (typeof trigger.props.href !== 'string' || !trigger.props.href.trim()) {
    throw new Error('HoverCard requires a trigger with a non-empty href')
  }

  return (
    <span
      ref={root}
      onKeyDownCapture={open ? closeOnEscape : undefined}
      className="canon-hover-card"
      onPointerEnter={(event) => {
        if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return
        hovered.current = true
        clearTimeout(timer.current)
        if (!open) timer.current = setTimeout(() => setOpen(true), openDelay)
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return
        hovered.current = false
        clearTimeout(timer.current)
        timer.current = setTimeout(() => {
          if (!keyboardFocus.current && !panel.current?.contains(panel.current.ownerDocument.activeElement)) setOpen(false)
        }, closeDelay)
      }}
      onPointerDown={(event) => {
        pressedWithPointer.current = true
        if (event.target instanceof Node && anchor.current?.contains(event.target)) keyboardFocus.current = false
      }}
      onPointerUp={() => { pressedWithPointer.current = false }}
      onPointerCancel={() => { pressedWithPointer.current = false }}
      onFocus={(event) => {
        if (!anchor.current?.contains(event.target)) return
        triggerFocus.current = event.target
        if (pressedWithPointer.current || event.currentTarget.contains(event.relatedTarget)) return
        keyboardFocus.current = true
        clearTimeout(timer.current)
        const link = event.target
        // 포커스가 일으킨 스크롤 이벤트가 전달된 다음 프레임에 연다.
        focusFrame.current = requestAnimationFrame(() => {
          focusFrame.current = requestAnimationFrame(() => {
            focusFrame.current = undefined
            if (keyboardFocus.current && link.ownerDocument.activeElement === link) setOpen(true)
          })
        })
      }}
      onBlur={(event) => {
        pressedWithPointer.current = false
        if (event.currentTarget.contains(event.relatedTarget)) return
        keyboardFocus.current = false
        if (focusFrame.current !== undefined) cancelAnimationFrame(focusFrame.current)
        if (hovered.current) return
        clearTimeout(timer.current)
        setOpen(false)
      }}
    >
      <span ref={anchor}>
        {cloneElement(trigger, {
          'aria-expanded': open,
          'aria-controls': open ? id : undefined,
        })}
      </span>
      {open && root.current && (
        <AriaPopover
          className="canon-hover-card-popover"
          isNonModal
          isOpen
          onOpenChange={setOpen}
          placement="bottom start"
          triggerRef={anchor}
          // shortcut: 트리거 뒤의 Tab 순서를 위해 포털 위치를 지정한다. React Aria에서 이 prop을 제거하면 PortalProvider로 옮긴다.
          UNSTABLE_portalContainer={root.current}
        >
          <div ref={panel} id={id} className="canon-hover-card-content">{children}</div>
        </AriaPopover>
      )}
    </span>
  )
}
