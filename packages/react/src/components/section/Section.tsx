import { useId, type ReactNode } from 'react'
import { Heading, type HeadingProps } from '../heading/Heading'
import { Text } from '../text/Text'
import type { StackProps } from '../stack/Stack'

export interface SectionProps {
  children: ReactNode
  title?: string
  description?: string
  level: HeadingProps['level']
  action?: ReactNode
  gap?: StackProps['gap']
  'aria-label'?: string
}

/**
 * 제목과 본문을 이름 있는 페이지 구획으로 묶는다.
 *
 * <!-- canon:selection source=docs/components/section.md -->
 * ### 언제 쓰나
 * - 페이지 안의 독립된 내용을 보이는 제목과 한 구획으로 묶을 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 내용을 표면에 묶을 때는 {@link Card}를 씁니다. 접어서 보이는 양을 조절할 때는 {@link Accordion}을 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 제목 수준은 문서 구조에 맞춰 지정한다. 보이는 제목을 생략하면 aria-label이 필요하다.
 *
 * ### 예시
 * `<Section title="보고서" level={2}>보고서 목록</Section>`
 */
export function Section({
  children, title, description, level, action, gap = '100', 'aria-label': ariaLabel,
}: SectionProps) {
  const headingId = useId()
  const hasTitle = Boolean(title?.trim())

  if (!hasTitle && !ariaLabel?.trim()) {
    throw new Error('Section requires a visible title or aria-label')
  }

  return (
    <section
      className="canon-section"
      data-gap={gap}
      aria-labelledby={hasTitle ? headingId : undefined}
      aria-label={hasTitle ? undefined : ariaLabel}
    >
      {(hasTitle || description || action != null) && (
        <header className="canon-section-header">
          {(hasTitle || description) && (
            <div className="canon-section-intro">
              {hasTitle && <Heading id={headingId} level={level} size={20}>{title}</Heading>}
              {description && <Text as="p" size={14} color="low">{description}</Text>}
            </div>
          )}
          {action}
        </header>
      )}
      <div className="canon-section-content">{children}</div>
    </section>
  )
}
