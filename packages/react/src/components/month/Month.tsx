import { Fragment, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { Button } from 'react-aria-components'
import { dateOf, say, shift, weeksOf, weekStart, WEEKDAYS } from './dates'

export interface MonthMark {
  /** 남긴 기록이 있다. 채운 점으로 표시한다. */
  written?: boolean
  /** 앞으로 할 일과 약속의 수다. 빈 고리로 셋까지 표시한다. */
  plans?: number
}

export interface MonthProps {
  /** 보여 줄 달이다. `YYYY-MM` */
  month: string
  /** 오늘이다. 날짜는 모두 `YYYY-MM-DD`다. */
  today: string
  /** 고른 날이다. */
  value?: string
  onValueChange: (day: string) => void
  /** 날마다 표시할 것을 돌려준다. */
  mark?: (day: string) => MonthMark
  /** 이보다 앞선 날은 고를 수 없다. */
  minValue?: string
  /** 이 날이 든 한 주만 보여 준다. 달이 바뀌는 주도 이어서 보인다. */
  week?: string
  /** 주마다 날짜 아래에 덧붙인다. 여러 날에 걸친 것을 그릴 때 쓴다. */
  under?: (week: string[]) => ReactNode
}

const MOVES: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }
const MONTH = /^\d{4}-\d{2}$/
const DAY = /^\d{4}-\d{2}-\d{2}$/

/**
 * 한 달의 날짜를 월요일부터 시작하는 격자로 보여 주고 날 하나를 고르게 한다. 날짜 아래에 남긴 기록은 채운 점, 앞으로 할 일은 빈 고리로 둔다.
 *
 * ### 제약
 * - `month`는 `YYYY-MM`, 날짜인 `today`, `value`, `minValue`, `week`는 `YYYY-MM-DD`여야 한다(throw).
 * - 달을 넘기는 버튼과 달 이름은 없다. 쓰는 쪽에서 두고 `month`를 바꾼다.
 * - 화살표 키로 날을 옮기고, Tab으로는 격자에 한 번만 머문다. 보이지 않는 날로는 옮기지 않는다.
 * - 표시가 작아서 하루에 얼마나 남겼는지까지는 보이지 않는다. `plans`는 셋까지만 그린다.
 * - 요일 이름과 읽어 주는 문구(`오늘`, `기록 있음`, `할 일 n개`)는 한국어로 고정되어 있다.
 *
 * ### 예시
 * ```tsx
 * <Month month="2026-03" today="2026-03-04" value={day} onValueChange={setDay} mark={(date) => ({ written: written.has(date) })} />
 * ```
 */
export function Month({ month, today, value, onValueChange, mark, minValue, week: only, under }: MonthProps) {
  if (!MONTH.test(month)) {
    throw new Error('Month requires month as YYYY-MM')
  }
  if ([today, value, minValue, only].some((day) => day !== undefined && !DAY.test(day))) {
    throw new Error('Month requires dates as YYYY-MM-DD')
  }

  const grid = useRef<HTMLDivElement>(null)
  const weeks = only ? [Array.from({ length: 7 }, (_, index) => shift(weekStart(only), index))] : weeksOf(month)
  const inside = (day?: string) => Boolean(day && (only || day.startsWith(month)) && (!minValue || day >= minValue))
  // Tab이 머무는 날이다. 고른 날, 오늘, 고를 수 있는 첫 날 순서로 정한다.
  const stop = inside(value) ? value : inside(today) ? today : weeks.flat().find(inside)
  const move = (event: KeyboardEvent) => {
    const from = (event.target as HTMLElement).closest<HTMLElement>('[data-day]')?.dataset.day
    if (!MOVES[event.key] || !from) return
    event.preventDefault()
    grid.current?.querySelector<HTMLElement>(`[data-day="${shift(from, MOVES[event.key])}"] button:not([disabled])`)?.focus()
  }

  return (
    <div ref={grid} className="canon-month" role="grid" aria-label={`${Number(month.slice(5))}월`} onKeyDownCapture={move}>
      <div className="canon-month-row" role="row">
        {[...WEEKDAYS.slice(1), WEEKDAYS[0]].map((name) => (
          <span key={name} className="canon-month-weekday" role="columnheader" aria-label={`${name}요일`}>{name}</span>
        ))}
      </div>
      {weeks.map((week) => (
        <Fragment key={week[0]}>
          <div className="canon-month-row" role="row">
            {week.map((day) => {
              if (!only && !day.startsWith(month)) return <span key={day} role="gridcell" />
              const selected = day === value
              const current = day === today
              const { written, plans = 0 } = mark?.(day) ?? {}
              const label = [say(day), current && '오늘', written && '기록 있음', plans > 0 && `할 일 ${plans}개`].filter(Boolean).join(', ')
              return (
                <span key={day} className="canon-month-cell" role="gridcell" data-day={day} aria-selected={selected}>
                  <Button
                    className="canon-month-day"
                    aria-label={label}
                    isDisabled={!inside(day)}
                    excludeFromTabOrder={day !== stop}
                    onPress={() => onValueChange(day)}
                  >
                    <span className="canon-month-date" data-selected={selected || undefined} data-today={current || undefined}>{dateOf(day)}</span>
                    <span className="canon-month-marks" aria-hidden>
                      {written && <span className="canon-month-mark" data-kind="written" />}
                      {Array.from({ length: Math.min(plans, 3) }, (_, index) => <span key={index} className="canon-month-mark" data-kind="plan" />)}
                    </span>
                  </Button>
                </span>
              )
            })}
          </div>
          {under?.(week)}
        </Fragment>
      ))}
    </div>
  )
}
