export type SpinnerProps = {
  size?: 'sm' | 'md' | 'lg'
} & (
  | { 'aria-label': string; 'aria-hidden'?: false }
  | { 'aria-label'?: never; 'aria-hidden': true }
)

/**
 * 완료 시점을 알 수 없는 작업이 진행 중임을 표시한다.
 *
 * <!-- canon:selection source=docs/components/spinner.md -->
 * ### 언제 쓰나
 * - 저장이나 불러오기가 진행 중이고 남은 양을 알 수 없을 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 대상의 상태는 {@link Badge}, 완료 직후의 결과는 {@link ToastProvider}, 계속 남는 안내는 {@link Banner}를 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 단독으로 쓰면 이름이 필수다. 주변에 진행 중 텍스트가 있으면 장식으로 숨긴다.
 *
 * ### 예시
 * `<Spinner aria-label="파일을 불러오는 중" />`
 */
export function Spinner({ size = 'md', 'aria-label': label, 'aria-hidden': hidden }: SpinnerProps) {
  if (!hidden && !label?.trim()) throw new Error('Spinner requires a non-empty aria-label or aria-hidden')
  return (
    <span className="canon-spinner" data-size={size} role={hidden ? undefined : 'progressbar'}
      aria-label={label} aria-hidden={hidden} />
  )
}
