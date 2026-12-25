type DateInput = Date | string

type TimestampOptions =
  | { format?: 'date' | 'date-time'; referenceTime?: never }
  | { format: 'relative'; referenceTime: DateInput }

export type TimestampProps = TimestampOptions & {
  date: DateInput
  locale?: string
  timeZone?: string
}

const isoDate = /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2}))?$/
const relativeUnits = [['day', 86400], ['hour', 3600], ['minute', 60], ['second', 1]] as const

function parseDate(value: DateInput | undefined, name: 'date' | 'referenceTime') {
  if (typeof value === 'string' && isoDate.test(value)) {
    const calendarDate = value.slice(0, 10)
    const midnight = new Date(calendarDate)
    const instant = new Date(value)
    if (Number.isFinite(+instant) && Number.isFinite(+midnight) && midnight.toISOString().startsWith(calendarDate)) {
      return instant
    }
  }
  if (value instanceof Date && Number.isFinite(+value)) return value
  throw new Error(`Timestamp requires a valid ${name} (Date or ISO date with an explicit offset for times)`)
}

function formatRelative(date: Date, reference: Date, locale: string) {
  const seconds = (+date - +reference) / 1000
  const [unit, divisor] = relativeUnits.find(([, size]) => Math.abs(seconds) >= size) ?? relativeUnits[3]
  return new Intl.RelativeTimeFormat(locale, { numeric: 'always' }).format(Math.trunc(seconds / divisor) || 0, unit)
}

/**
 * 기계가 읽을 수 있는 날짜나 시각을 표시한다.
 *
 * <!-- canon:selection source=docs/components/timestamp.md -->
 * ### 언제 쓰나
 * - 목록이나 카드에 날짜, 시각, 또는 기준 시각으로부터 지난 시간을 보여 줄 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 사용자가 날짜를 입력하거나 선택해야 하는 경우에는 표시용 Timestamp를 사용하지 않습니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 시각이 있는 ISO 문자열에는 Z 또는 UTC 오프셋을 명시한다.
 * - 상대 시간에는 기준 시각을 지정한다.
 *
 * ### 예시
 * `<Timestamp date="2026-12-26T08:00:00Z" format="date-time" locale="ko-KR" timeZone="Asia/Seoul" />`
 */
export function Timestamp({ date, format = 'date', referenceTime, locale = 'en-US', timeZone = 'UTC' }: TimestampProps) {
  const instant = parseDate(date, 'date')
  if (format !== 'date' && format !== 'date-time' && format !== 'relative') {
    throw new Error('Timestamp requires a date, date-time, or relative format')
  }

  const text = format === 'relative'
    ? formatRelative(instant, parseDate(referenceTime, 'referenceTime'), locale)
    : new Intl.DateTimeFormat(locale, {
        dateStyle: 'medium',
        timeStyle: format === 'date-time' ? 'short' : undefined,
        hourCycle: format === 'date-time' ? 'h23' : undefined,
        timeZone,
      }).format(instant)

  // 같은 로캘도 서버와 브라우저의 Intl 데이터 버전에 따라 표시 텍스트가 다를 수 있다.
  return <time suppressHydrationWarning className="canon-timestamp" dateTime={instant.toISOString()}>{text}</time>
}
