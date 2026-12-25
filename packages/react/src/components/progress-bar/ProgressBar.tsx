export interface ProgressBarProps {
  'aria-label': string
  value?: number
  maxValue?: number
}

/**
 * 작업의 진행 상태를 가로 막대로 표시한다.
 *
 * <!-- canon:selection source=docs/components/progress-bar.md -->
 * ### 언제 쓰나
 * - 파일 업로드처럼 진행량을 값으로 전달하거나, 값이 집계되기 전 같은 자리에 진행 표시를 유지할 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 남은 양을 알 수 없고 버튼이나 작은 영역에 진행 중 표시가 필요하면 {@link Spinner}를 씁니다.
 * - 로딩 중 콘텐츠가 들어갈 자리를 먼저 보여 주려면 {@link Skeleton}을 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 진행량을 모르면 `value`를 생략한다.
 *
 * ### 예시
 * ```tsx
 * <ProgressBar aria-label="파일 업로드" value={3} maxValue={5} />
 * ```
 */
export function ProgressBar({ 'aria-label': label, value, maxValue = 100 }: ProgressBarProps) {
  if (typeof label !== 'string' || !label.trim()) {
    throw new Error('ProgressBar requires a non-empty aria-label')
  }
  if (!Number.isFinite(maxValue) || maxValue <= 0) {
    throw new Error('ProgressBar requires a positive finite maxValue')
  }
  const progress = value === undefined ? undefined : Math.min(maxValue, Math.max(0, Number.isNaN(value) ? 0 : value))

  return (
    <span className="canon-progress-bar-track">
      <progress
        className="canon-progress-bar"
        data-indeterminate={progress === undefined || undefined}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={maxValue}
        aria-valuenow={progress}
        max={maxValue}
        value={progress}
      />
      {progress === undefined && <span className="canon-progress-bar-indicator" aria-hidden />}
    </span>
  )
}
