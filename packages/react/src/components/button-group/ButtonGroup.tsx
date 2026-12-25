import type { ReactNode } from 'react'

export type ButtonGroupProps = { children: ReactNode } & (
  | { 'aria-label': string; 'aria-labelledby'?: string }
  | { 'aria-label'?: string; 'aria-labelledby': string }
)

/**
 * 관련 버튼을 한 줄에 붙인다.
 *
 * <!-- canon:selection source=docs/components/button-group.md -->
 * ### 언제 쓰나
 * - 관련 동작을 붙은 모양으로 한 줄에 배치할 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 켜짐과 꺼짐 상태가 있는 버튼은 {@link ToggleButtonGroup}으로 묶습니다.
 * - 버튼 사이에 일정한 간격이 필요하면 {@link Stack}을 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 그룹 이름은 비어 있지 않은 aria-label 또는 aria-labelledby로 지정한다.
 *
 * ### 예시
 * `<ButtonGroup aria-label="이동"><Button>이전</Button><Button>다음</Button></ButtonGroup>`
 */
export function ButtonGroup({ children, 'aria-label': label, 'aria-labelledby': labelledBy }: ButtonGroupProps) {
  if (!label?.trim() && !labelledBy?.trim()) {
    throw new Error('ButtonGroup requires aria-label or aria-labelledby')
  }

  return <div className="canon-button-group" role="group" aria-label={label} aria-labelledby={labelledBy}>{children}</div>
}
