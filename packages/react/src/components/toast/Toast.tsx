'use client'

import { X as XIcon } from '@phosphor-icons/react'
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'

import type { StatusTone } from '../status-tone'
import { Button, IconButton } from '../button/Button'

export interface ToastOptions {
  children: string
  tone?: StatusTone
  urgent?: boolean
  duration?: number
  dismissLabel: string
  action?: { label: string; onPress: () => void }
}

export interface ToastProviderProps {
  children: ReactNode
}

type ToastEntry = ToastOptions & { id: number }
const ToastContext = createContext<((options: ToastOptions) => void) | null>(null)

function ToastItem({ entry, dismiss }: { entry: ToastEntry; dismiss: (id: number) => void }) {
  const { id, children, tone = 'neutral', duration = 5000, dismissLabel, action } = entry
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const item = useRef<HTMLLIElement>(null)
  const remaining = useRef(duration)
  const paused = hovered || focused

  useEffect(() => {
    if (action || paused) return
    const start = performance.now()
    const timer = window.setTimeout(() => dismiss(id), remaining.current)
    return () => {
      window.clearTimeout(timer)
      remaining.current = Math.max(0, remaining.current - (performance.now() - start))
    }
  }, [action, dismiss, id, paused])

  return (
    <li ref={item} className="canon-toast canon-feedback" data-tone={tone}
      onPointerEnter={(event) => { if (event.pointerType !== 'touch') setHovered(true) }}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false) }}>
      <span className="canon-feedback-content">{children}</span>
      {action && <Button variant="quiet" size="sm" onPress={action.onPress}>{action.label}</Button>}
      <IconButton className="canon-toast-dismiss" variant="quiet" size="sm" icon={<XIcon aria-hidden />}
        aria-label={dismissLabel} onPress={({ pointerType }) => {
          if (pointerType === 'keyboard' || pointerType === 'virtual') {
            const neighbor = item.current?.nextElementSibling ?? item.current?.previousElementSibling
            neighbor?.querySelector<HTMLButtonElement>('.canon-toast-dismiss')?.focus()
          }
          dismiss(id)
        }} />
    </li>
  )
}

/**
 * 아래 트리의 알림을 모아 화면 모서리에 표시하고 보조 기술에 알린다.
 *
 * <!-- canon:selection source=docs/components/toast-provider.md -->
 * ### 언제 쓰나
 * - 저장이나 복사처럼 방금 실행한 동작의 결과를 작업 흐름을 유지한 채 전할 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 계속 알아야 하는 정보는 {@link Banner}, 대상에 붙는 상태는 {@link Badge}, 완료 전의 대기 표시는 {@link Spinner}를 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 알림을 추가하는 컴포넌트는 ToastProvider 안에서 useToast를 호출한다.
 *
 * ### 예시
 * `<ToastProvider><App /></ToastProvider>`
 */
export function ToastProvider({ children }: ToastProviderProps) {
  const [entries, setEntries] = useState<ToastEntry[]>([])
  const nextId = useRef(0)
  const showToast = useCallback((options: ToastOptions) => {
    if (!options.children.trim() || !options.dismissLabel.trim()) {
      throw new Error('Toast requires a message and a non-empty dismissLabel')
    }
    if (options.duration !== undefined && (!Number.isFinite(options.duration) || options.duration <= 0 || options.duration > 2147483647)) {
      throw new Error('Toast duration must be between 0 (exclusive) and 2147483647 milliseconds')
    }
    const entry = { ...options, id: nextId.current++ }
    setEntries((current) => [...current, entry].slice(-5))
  }, [])
  const dismiss = useCallback((id: number) => {
    setEntries((current) => current.filter((entry) => entry.id !== id))
  }, [])
  const announcements = { status: [] as ReactNode[], alert: [] as ReactNode[] }
  for (const { id, children, urgent } of entries) {
    announcements[urgent ? 'alert' : 'status'].push(<div key={id}>{children}</div>)
  }

  return (
    <ToastContext value={showToast}>
      {children}
      <div className="canon-toast-announcements" data-react-aria-top-layer="true">
        <div role="status" aria-atomic="false">{announcements.status}</div>
        <div role="alert" aria-atomic="false">{announcements.alert}</div>
      </div>
      <ol className="canon-toast-stack" role="list" hidden={entries.length === 0} data-react-aria-top-layer="true">
        {entries.map((entry) => <ToastItem key={entry.id} entry={entry} dismiss={dismiss} />)}
      </ol>
    </ToastContext>
  )
}

/** 현재 ToastProvider에 알림을 추가하는 함수를 반환한다. */
export function useToast() {
  const showToast = useContext(ToastContext)
  if (!showToast) throw new Error('useToast requires ToastProvider')
  return showToast
}
