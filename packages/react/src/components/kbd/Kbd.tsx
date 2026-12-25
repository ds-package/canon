import type { ReactNode } from 'react'

export interface KbdProps {
  children: ReactNode
}

/**
 * 사용자가 누르는 키를 표시한다.
 *
 * <!-- canon:selection source=docs/components/kbd.md -->
 * ### 언제 쓰나
 * - 키보드 단축키나 한 개의 키를 안내할 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 실행할 명령이나 코드 조각을 적을 때는 {@link Code}를 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 키 조합은 키마다 Kbd를 쓰고 사이에 구분자를 넣는다.
 * ### 예시
 * `<Text as="p"><Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>를 누르세요.</Text>`
 */
export function Kbd({ children }: KbdProps) {
  return <kbd className="canon-kbd">{children}</kbd>
}
