export interface DividerProps {
  orientation?: 'horizontal' | 'vertical'
  'aria-hidden'?: boolean
}

/**
 * 인접한 콘텐츠를 선으로 구분한다.
 *
 * <!-- canon:selection source=docs/components/divider.md -->
 * ### 언제 쓰나
 * - 붙어 있는 두 영역의 경계에 선이 필요할 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 사이의 간격만 정할 때는 {@link Stack}을 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 구분의 의미가 이미 전달됐으면 `aria-hidden`으로 보조 기술에서 숨긴다.
 *
 * ### 예시
 * `<Divider orientation="vertical" aria-hidden />`
 */
export function Divider({ orientation = 'horizontal', 'aria-hidden': hidden }: DividerProps) {
  if (orientation !== 'horizontal' && orientation !== 'vertical') {
    throw new Error('Divider requires a horizontal or vertical orientation')
  }

  return (
    <div
      className="canon-divider"
      data-orientation={orientation}
      role={hidden ? undefined : 'separator'}
      aria-orientation={hidden ? undefined : orientation}
      aria-hidden={hidden || undefined}
    />
  )
}
