import { type PointerEvent, type ReactNode, useCallback, useRef, useState } from 'react'
import { Button, Dialog as AriaDialog, Heading, Modal, ModalOverlay } from 'react-aria-components'
import { Check as CheckIcon, X as XIcon } from '@phosphor-icons/react'
import { IconButton } from '../button/Button'

/** 시트가 멈추는 높이다. `medium`은 화면의 절반, `large`는 위에 뒤 화면이 조금 남는 높이다. */
export type BottomSheetDetent = 'medium' | 'large'

export interface BottomSheetDone {
  /** 확인 동작의 이름이다. 화면에는 아이콘만 보이고 보조 기술이 이 이름을 읽는다. */
  label: string
  disabled?: boolean
  onPress: () => void
  /** 눌러도 시트를 닫지 않는다. 같은 시트 안에서 다음 단계로 갈 때 쓴다. */
  stay?: boolean
}

export interface BottomSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  /** 오른쪽 위의 확인 동작이다. 없으면 닫기만 둔다. */
  done?: BottomSheetDone
  /**
   * 멈출 높이를 낮은 것부터 적는다. 두 개 이상이면 첫 높이로 열리고, 손잡이를 끌거나 눌러(키보드와 스크린리더 포함) 높이를 바꾼다.
   * 없으면 내용 높이에 맞춘다.
   */
  detents?: BottomSheetDetent[]
  /** 처음 열릴 높이다. `detents`에 있는 값이어야 하고, 없으면 `detents`의 첫 높이로 연다. */
  defaultDetent?: BottomSheetDetent
  /** 높이가 바뀐 뒤에 부른다. 높이에 따라 안의 배치를 바꿀 때 쓴다. */
  onDetentChange?: (detent: BottomSheetDetent) => void
  /** 시트 맨 아래에 붙는 영역이다. 안쪽이 스크롤되어도 그대로 있다. 입력 막대처럼 늘 손 닿는 곳에 둘 것을 넣는다. */
  footer?: ReactNode
  /** 함수로 넘기면 `leave(then)`을 받는다. 안쪽 버튼이 시트를 내려보낸 뒤 `then`을 실행할 때 쓴다. */
  children: ReactNode | ((leave: (then: () => void) => void) => ReactNode)
}

/** 움직임의 길이(ms)다. 정본은 `docs/foundations/motion.md`다. */
const DURATION = { state: 120, enter: 160, surface: 240 } as const
/** 이만큼(px) 끌어내리고 놓으면 닫는다. */
const CLOSE_AT = 96
/** 이보다 빠르게(px/ms) 내리치면 거리가 짧아도 닫는다. 높이 단계가 있으면 이 빠르기로 다음 단계로 넘어간다. */
const FLICK = 0.6
/** 손가락이 이만큼(px) 움직여야 끌기로 본다. 그보다 짧으면 손잡이를 누른 것이다. */
const SLOP = 4
/** 높이 단계마다 덮는 화면의 비율이다. `large`는 높이 단계가 없을 때의 최대 높이와 같다. */
const HEIGHT: Record<BottomSheetDetent, number> = { medium: 0.5, large: 0.92 }
const percent = (detent: BottomSheetDetent) => `${HEIGHT[detent] * 100}%`

/** 정해진 길이로 한 번 움직인다. 끝나면 `done`을 부르고, 움직임을 줄인 사용자와 움직일 수 없는 환경에서는 바로 부른다. */
function play(element: HTMLElement | null, frames: Keyframe[], length: keyof typeof DURATION, done?: () => void) {
  const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!element || still || typeof element.animate !== 'function') return done?.()
  // 끝난 모습을 잡아 두어야 화면에서 빠지기 전에 원래 자리가 잠깐 보이지 않는다.
  const animation = element.animate(frames, { duration: DURATION[length], easing: 'ease-out', fill: done ? 'forwards' : 'none' })
  // 가려진 탭에서는 애니메이션이 멈춰 onfinish가 오지 않는다. 화면이 갇히지 않도록 시간을 재서 끝낸다.
  setTimeout(() => { animation.finish(); done?.() }, DURATION[length])
}

/**
 * 화면 아래에서 올라와 하던 일을 잠시 멈추고 다른 일을 하게 하는 시트다. 뒤 화면이 조금 보이고, 손잡이를 내리거나 닫기를 눌러 돌아간다.
 *
 * ### 제약
 * - `title`은 비어 있지 않은 텍스트여야 한다(throw). 시트의 접근 가능한 이름이 된다.
 * - `open`과 `onOpenChange`로만 연다. 닫기, Esc, 바깥 누름, 끌어내림은 내려가는 움직임이 끝난 뒤 `onOpenChange(false)`를 부른다.
 * - `done`을 누르면 시트를 내려보낸 뒤 `onPress`를 부르고 닫는다. `stay`면 내려보내지 않고 `onPress`만 부른다.
 * - `children`이 받은 `leave(then)`은 시트를 내려보내기만 한다. `then`에서 `open`을 `false`로 바꾼다.
 * - `defaultDetent`는 `detents`에 있는 값이어야 한다(throw). `detents`가 하나 이하면 높이 단계 없이 내용 높이에 맞춘다.
 * - 내용이 길면 시트 안에서 스크롤한다. 늘 보여야 하는 입력이나 동작은 `footer`에 둔다.
 * - 닫기와 손잡이의 이름(`닫기`, `시트 키우기`, `시트 줄이기`)은 한국어로 고정되어 있다.
 *
 * ### 예시
 * ```tsx
 * <BottomSheet open={open} onOpenChange={setOpen} title="새 기록" done={{ label: '저장', onPress: save }}>
 *   <TextArea label="내용" value={text} onValueChange={setText} />
 * </BottomSheet>
 * ```
 */
export function BottomSheet({ open, onOpenChange, title, done, detents, defaultDetent, onDetentChange, footer, children }: BottomSheetProps) {
  if (typeof title !== 'string' || !title.trim()) {
    throw new Error('BottomSheet requires a title')
  }
  if (defaultDetent !== undefined && !detents?.includes(defaultDetent)) {
    throw new Error('BottomSheet defaultDetent must be one of its detents')
  }

  const sizes = detents && detents.length > 1 ? detents : null
  const opening = sizes ? defaultDetent ?? sizes[0] : null
  const [detent, setDetent] = useState<BottomSheetDetent | null>(opening)
  const first = useRef(opening)
  first.current = opening
  const modal = useRef<HTMLDivElement>(null)
  const scrim = useRef<HTMLSpanElement>(null)
  const start = useRef<{ y: number; height: number; moved: boolean } | null>(null)
  const last = useRef({ y: 0, at: 0, speed: 0 })
  const movedAt = useRef(0)
  const offset = useRef(0)
  const leaving = useRef(false)
  const mount = useCallback((element: HTMLDivElement | null) => {
    modal.current = element
    if (!element) return
    leaving.current = false
    offset.current = 0
    setDetent(first.current)
    play(element, [{ transform: 'translateY(100%)' }, { transform: 'none' }], 'surface')
  }, [])
  const dim = useCallback((element: HTMLSpanElement | null) => {
    scrim.current = element
    play(element, [{ opacity: 0 }, { opacity: 1 }], 'enter')
  }, [])
  const px = (to: BottomSheetDetent) => (modal.current?.parentElement?.offsetHeight ?? 0) * HEIGHT[to]
  const move = (next: number) => {
    offset.current = next
    if (modal.current) modal.current.style.transform = next ? `translateY(${next}px)` : ''
    if (scrim.current && modal.current) scrim.current.style.opacity = next ? String(1 - next / modal.current.offsetHeight) : ''
  }
  // 손을 놓은 자리에서 이어서 내려간다.
  const leave = (then: () => void) => {
    if (leaving.current) return
    leaving.current = true
    play(scrim.current, [{ opacity: 0 }], 'enter', () => {})
    play(modal.current, [{ transform: `translateY(${offset.current}px)` }, { transform: 'translateY(100%)' }], 'enter', then)
  }
  const close = () => leave(() => onOpenChange(false))
  const settle = () => {
    const from = offset.current
    move(0)
    if (from) play(modal.current, [{ transform: `translateY(${from}px)` }, { transform: 'none' }], 'state')
  }
  const choose = (to: BottomSheetDetent) => {
    if (to === detent) return
    setDetent(to)
    onDetentChange?.(to)
  }
  // 크기는 움직이지 않는다(motion.md 규칙 4). 키울 때는 새 높이로 바꾼 뒤 아래에서 밀어 올리고,
  // 줄일 때는 높이를 둔 채 아래로 내린 뒤 새 높이로 바꾼다. 어느 쪽이든 위 가장자리만 움직여 보인다.
  const snap = (to: BottomSheetDetent) => {
    const element = modal.current
    if (!element) return
    const from = element.offsetHeight
    const target = px(to)
    if (target >= from) {
      element.style.height = percent(to)
      choose(to)
      play(element, [{ transform: `translateY(${target - from}px)` }, { transform: 'none' }], 'surface')
      return
    }
    element.style.height = `${from}px`
    play(element, [{ transform: 'none' }, { transform: `translateY(${from - target}px)` }], 'surface', () => {
      element.getAnimations?.().forEach((animation) => animation.cancel())
      element.style.height = percent(to)
      choose(to)
    })
  }
  const next = sizes && detent ? sizes[(sizes.indexOf(detent) + 1) % sizes.length] : null
  const grows = !!(sizes && detent && sizes.indexOf(detent) < sizes.length - 1)
  // 머리 부분을 끌어 닫는 것은 닫기 버튼의 지름길이다. 높이 단계가 있으면 끌어서 단계 사이를 오간다.
  const drag = {
    onPointerDownCapture: (event: PointerEvent) => {
      if ((event.target as HTMLElement).closest('button:not([data-grabber])')) return
      start.current = { y: event.clientY, height: modal.current?.offsetHeight ?? 0, moved: false }
      last.current = { y: event.clientY, at: event.timeStamp, speed: 0 }
    },
    onPointerMoveCapture: (event: PointerEvent) => {
      const now = start.current
      if (!now || leaving.current) return
      const dy = event.clientY - now.y
      if (!now.moved) {
        if (Math.abs(dy) < SLOP) return
        now.moved = true
        event.currentTarget.setPointerCapture?.(event.pointerId)
      }
      movedAt.current = Date.now()
      const { y, at, speed } = last.current
      last.current = { y: event.clientY, at: event.timeStamp, speed: event.timeStamp > at ? (event.clientY - y) / (event.timeStamp - at) : speed }
      if (!sizes || !modal.current) return move(Math.max(0, dy))
      const lowest = px(sizes[0])
      const height = Math.min(px(sizes[sizes.length - 1]), now.height - dy)
      modal.current.style.height = `${Math.max(lowest, height)}px`
      move(Math.max(0, lowest - height))
    },
    onPointerUpCapture: () => {
      const now = start.current
      start.current = null
      if (!now?.moved) return
      const { speed } = last.current
      if (offset.current > CLOSE_AT || (offset.current > 0 && speed > FLICK)) return close()
      if (!sizes || !modal.current) return settle()
      if (offset.current > 0) {
        modal.current.style.height = percent(sizes[0])
        choose(sizes[0])
        return settle()
      }
      const height = modal.current.offsetHeight
      const near = sizes.reduce((best, size) => (Math.abs(px(size) - height) < Math.abs(px(best) - height) ? size : best))
      if (speed < -FLICK) snap(sizes.find((size) => px(size) > height + 1) ?? sizes[sizes.length - 1])
      else if (speed > FLICK) snap([...sizes].reverse().find((size) => px(size) < height - 1) ?? sizes[0])
      else snap(near)
    },
    onPointerCancelCapture: () => {
      start.current = null
      if (sizes && detent && modal.current) modal.current.style.height = percent(detent)
      settle()
    },
  }

  return (
    <ModalOverlay className="canon-bottom-sheet-overlay" isOpen={open} onOpenChange={(to) => (to ? onOpenChange(true) : close())} isDismissable>
      <span ref={dim} className="canon-bottom-sheet-scrim" aria-hidden />
      <Modal ref={mount} className="canon-bottom-sheet-modal" style={sizes && detent ? { height: percent(detent), maxHeight: 'none' } : undefined}>
        <AriaDialog className="canon-bottom-sheet">
          <div className="canon-bottom-sheet-header" {...drag}>
            {next ? (
              <Button
                className="canon-bottom-sheet-grabber"
                data-grabber
                aria-label={grows ? '시트 키우기' : '시트 줄이기'}
                // 끌다가 놓은 직후의 누름은 끌기의 끝이므로 높이를 바꾸지 않는다.
                onPress={() => { if (Date.now() - movedAt.current > 400) snap(next) }}
              >
                <span className="canon-bottom-sheet-pill" aria-hidden />
              </Button>
            ) : <span className="canon-bottom-sheet-pill" aria-hidden />}
            <div className="canon-bottom-sheet-bar">
              <IconButton shape="round" size="lg" aria-label="닫기" icon={<XIcon aria-hidden />} onPress={close} />
              <Heading className="canon-bottom-sheet-title" slot="title">{title}</Heading>
              {done && (
                <IconButton
                  shape="round"
                  size="lg"
                  variant="primary"
                  aria-label={done.label}
                  disabled={done.disabled}
                  icon={<CheckIcon aria-hidden />}
                  onPress={() => (done.stay ? done.onPress() : leave(() => { done.onPress(); onOpenChange(false) }))}
                />
              )}
            </div>
          </div>
          <div className="canon-bottom-sheet-body" data-with-footer={footer ? true : undefined}>
            {typeof children === 'function' ? children(leave) : children}
          </div>
          {footer && <div className="canon-bottom-sheet-footer">{footer}</div>}
        </AriaDialog>
      </Modal>
    </ModalOverlay>
  )
}
