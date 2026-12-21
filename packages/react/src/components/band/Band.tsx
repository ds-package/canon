import { Button } from 'react-aria-components'

export interface BandProps {
  /** 띠 위에 보이는 이름이다. */
  label: string
  /** 읽어 주는 이름이다. 시작과 끝 날짜를 넣는다. */
  'aria-label': string
  /** 이 띠가 차지하는 칸의 수다. 어느 칸에 둘지는 쓰는 쪽에서 정한다. */
  span: number
  /** 지나온 칸의 수다. 그만큼 채워서 보여 준다. */
  past: number
  /** 이 줄에서 띠가 시작하면 `true`다. 앞 주에서 이어지면 `false`로 두어 그쪽 끝을 둥글게 하지 않는다. */
  opens: boolean
  /** 이 줄에서 띠가 끝나면 `true`다. 다음 주로 이어지면 `false`로 둔다. */
  closes: boolean
  selected: boolean
  onPress: () => void
}

/**
 * 여러 날에 걸친 일정 하나를 달력의 한 주 위에 띠로 그린다. 누르면 그 일정을 고른다.
 *
 * ### 제약
 * - `label`과 `aria-label`은 비어 있지 않은 텍스트여야 한다(throw). `aria-label`에는 시작과 끝 날짜를 넣는다.
 * - `span`은 1 이상이고 `past`는 0 이상 `span` 이하여야 한다(throw).
 * - 띠의 너비와 놓일 칸은 정하지 않는다. 쓰는 쪽의 grid가 `span`만큼의 칸을 준다.
 * - 한 일정이 여러 주에 걸치면 주마다 Band를 하나씩 두고 `opens`, `closes`로 이어지는 끝을 표시한다.
 * - 강조색은 `selected`인 띠 하나에만 쓴다. 고르지 않은 띠는 이름으로만 구별된다.
 *
 * ### 예시
 * ```tsx
 * <Band label="여행" aria-label="여행, 3월 4일부터 3월 6일까지" span={3} past={1} opens closes selected={false} onPress={select} />
 * ```
 */
export function Band({ label, 'aria-label': ariaLabel, span, past, opens, closes, selected, onPress }: BandProps) {
  if (typeof label !== 'string' || !label.trim()) {
    throw new Error('Band requires a visible label')
  }
  if (typeof ariaLabel !== 'string' || !ariaLabel.trim()) {
    throw new Error('Band requires an aria-label')
  }
  if (!(span >= 1) || !(past >= 0 && past <= span)) {
    throw new Error('Band requires span of at least 1 and past between 0 and span')
  }

  return (
    <Button
      className="canon-band"
      aria-label={ariaLabel}
      aria-current={selected || undefined}
      data-opens={opens || undefined}
      data-closes={closes || undefined}
      data-past={past > 0 || undefined}
      onPress={onPress}
    >
      <span className="canon-band-fill" aria-hidden style={{ width: `${(past / span) * 100}%` }} />
      <span className="canon-band-label">{label}</span>
    </Button>
  )
}
