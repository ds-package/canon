export interface SkeletonProps {
  shape?: 'text' | 'rectangle' | 'circle'
}

/**
 * 콘텐츠가 도착하기 전에 자리를 표시한다.
 *
 * <!-- canon:selection source=docs/components/skeleton.md -->
 * ### 언제 쓰나
 * - 불러올 콘텐츠의 모양과 배치를 미리 알 수 있을 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 배치를 알 수 없거나 저장처럼 작업이 진행 중임을 알려야 할 때는 {@link Spinner}를 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 불러오는 중이라는 안내는 사용하는 쪽에서 제공한다.
 *
 * ### 예시
 * `<Skeleton shape="rectangle" />`
 */
export function Skeleton({ shape = 'text' }: SkeletonProps) {
  if (shape !== 'text' && shape !== 'rectangle' && shape !== 'circle') {
    throw new Error('Skeleton requires a text, rectangle, or circle shape')
  }

  return <span className="canon-skeleton" data-shape={shape} aria-hidden="true" />
}
