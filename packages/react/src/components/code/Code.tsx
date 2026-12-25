import type { ReactNode } from 'react'

export interface CodeProps {
  children: ReactNode
}

/**
 * 문장 속 코드 조각을 표시한다.
 *
 * <!-- canon:selection source=docs/components/code.md -->
 * ### 언제 쓰나
 * - 명령, 식별자, 짧은 코드 조각을 문장 안에 표시할 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 여러 줄 코드나 구문 강조가 필요한 예제는 코드 블록으로 표시합니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 한 줄에 들어가는 코드 조각을 넣는다.
 * ### 예시
 * `<Text as="p"><Code>pnpm check</Code>를 실행하세요.</Text>`
 */
export function Code({ children }: CodeProps) {
  return <code className="canon-code">{children}</code>
}
