import type { ReactNode } from 'react'

import { Heading, type HeadingProps } from '../heading/Heading'
import { Stack } from '../stack/Stack'
import { Text } from '../text/Text'

export interface EmptyStateProps {
  title: string
  level: HeadingProps['level']
  description?: string
  children?: ReactNode
}

/**
 * 비어 있는 콘텐츠 영역에 이유와 다음 행동을 안내한다.
 *
 * <!-- canon:selection source=docs/components/empty-state.md -->
 * ### 언제 쓰나
 * - 첫 사용, 검색 결과 없음처럼 표시할 내용이 없는 영역을 설명할 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 콘텐츠가 로딩 중이면 진행 상태에 맞춰 {@link Spinner}나 {@link ProgressBar}를 씁니다.
 * - 콘텐츠를 유지하면서 안내를 더할 때는 {@link Banner}를 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 문서의 제목 계층에 맞춰 `level`을 지정한다.
 *
 * ### 예시
 * ```tsx
 * <EmptyState title="검색 결과 없음" level={2} />
 * ```
 */
export function EmptyState({ title, level, description, children }: EmptyStateProps) {
  if (typeof title !== 'string' || !title.trim()) {
    throw new Error('EmptyState requires a non-empty title')
  }

  return (
    <div className="canon-empty-state">
      <Stack gap="150" align="center">
        <Heading level={level} size={20}>{title}</Heading>
        {description && <Text as="p" size={14} color="low">{description}</Text>}
        {children}
      </Stack>
    </div>
  )
}
