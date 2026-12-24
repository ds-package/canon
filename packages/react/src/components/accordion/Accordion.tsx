import type { ReactNode } from 'react'
import { Button as AriaButton, Disclosure, DisclosureGroup, DisclosurePanel } from 'react-aria-components'
import { CaretDown as CaretDownIcon } from '@phosphor-icons/react'

export interface AccordionProps {
  children: ReactNode
  defaultValue?: string
}

export interface AccordionItemProps {
  id: string
  title: string
  level: 1 | 2 | 3 | 4 | 5 | 6
  children: ReactNode
}

/**
 * 여러 구역에서 한 번에 하나의 내용을 펼친다.
 *
 * <!-- canon:selection source=docs/components/accordion.md -->
 * ### 언제 쓰나
 * - 자주 묻는 질문처럼 여러 제목을 먼저 훑은 뒤 필요한 구역을 펼쳐 읽을 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 같은 자리에서 화면이나 내용 패널을 바꿀 때는 {@link Tabs}를 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 각 AccordionItem에 고유한 id를 지정한다.
 *
 * ### 예시
 * `<Accordion><AccordionItem id="faq" title="질문" level={3}>답변</AccordionItem></Accordion>`
 */
export function Accordion({ children, defaultValue }: AccordionProps) {
  if (defaultValue !== undefined && (typeof defaultValue !== 'string' || !defaultValue || /\s/.test(defaultValue))) {
    throw new Error('Accordion requires defaultValue to be a non-empty id without whitespace')
  }

  return (
    <DisclosureGroup className="canon-accordion" defaultExpandedKeys={defaultValue === undefined ? undefined : [defaultValue]}>
      {children}
    </DisclosureGroup>
  )
}

/**
 * Accordion에서 제목 버튼으로 펼치는 구역이다.
 *
 * ### 제약
 * - Accordion 안에서 고유한 id를 쓰고 문서 구조에 맞는 제목 수준을 지정한다.
 */
export function AccordionItem({ id, title, level, children }: AccordionItemProps) {
  if (typeof id !== 'string' || !id || /\s/.test(id)) {
    throw new Error('AccordionItem requires a non-empty id without whitespace')
  }
  if (typeof title !== 'string' || !title.trim()) {
    throw new Error('AccordionItem requires a visible title')
  }
  if (!Number.isInteger(level) || level < 1 || level > 6) {
    throw new Error('AccordionItem requires a level from 1 to 6')
  }

  const Heading = `h${level}` as const
  return (
    <Disclosure className="canon-accordion-item" id={id}>
      {({ isExpanded }) => (
        <>
          <Heading className="canon-accordion-heading">
            <AriaButton className="canon-accordion-trigger" slot="trigger">
              {title}
              <CaretDownIcon className="canon-accordion-icon" aria-hidden="true" />
            </AriaButton>
          </Heading>
          <DisclosurePanel className="canon-accordion-panel">
            <div className="canon-accordion-content" inert={!isExpanded}>{children}</div>
          </DisclosurePanel>
        </>
      )}
    </Disclosure>
  )
}
