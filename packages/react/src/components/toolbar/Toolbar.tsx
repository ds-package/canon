import type { ReactNode } from 'react'
import { Toolbar as AriaToolbar } from 'react-aria-components'

export type ToolbarProps = {
  children: ReactNode
  orientation?: 'horizontal' | 'vertical'
} & (
  | { 'aria-label': string; 'aria-labelledby'?: string }
  | { 'aria-label'?: string; 'aria-labelledby': string }
)

/**
 * 관련 동작을 한 줄에 모으고 화살표 키로 이동하게 한다.
 *
 * <!-- canon:selection source=docs/components/toolbar.md -->
 * ### 언제 쓰나
 * - 같은 영역을 편집하거나 표시 방식을 조정하는 동작을 화살표 키로 탐색하게 할 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 버튼을 붙여 보이게 할 때는 {@link ButtonGroup}을 씁니다. ButtonGroup은 키보드 이동을 바꾸지 않습니다.
 * - 여러 토글의 값을 한 묶음으로 관리할 때는 {@link ToggleButtonGroup}을 씁니다. 그 묶음을 Toolbar 안에 둘 수 있습니다.
 * - 폭이 부족할 때 뒤쪽 항목을 접으려면 {@link OverflowList}를 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 비어 있지 않은 aria-label 또는 aria-labelledby가 필요하다.
 * - 구분선의 방향은 도구 모음 방향과 직교하게 지정한다.
 * - TextField, Select, Slider처럼 화살표 키를 쓰는 요소는 넣지 않는다.
 *
 * ### 예시
 * `<Toolbar aria-label="편집"><Button>복사</Button><Button>붙여넣기</Button></Toolbar>`
 */
export function Toolbar({ children, orientation = 'horizontal', 'aria-label': label, 'aria-labelledby': labelledBy }: ToolbarProps) {
  if (!label?.trim() && !labelledBy?.trim()) {
    throw new Error('Toolbar requires aria-label or aria-labelledby')
  }
  if (orientation !== 'horizontal' && orientation !== 'vertical') {
    throw new Error('Toolbar requires a horizontal or vertical orientation')
  }

  return (
    <AriaToolbar className="canon-toolbar" orientation={orientation} aria-label={label?.trim() || undefined} aria-labelledby={labelledBy}>
      {children}
    </AriaToolbar>
  )
}
