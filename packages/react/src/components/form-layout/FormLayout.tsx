import type { ReactNode } from 'react'
import type { StackProps } from '../stack/Stack'

export interface FormLayoutProps {
  children: ReactNode
  gap?: StackProps['gap']
  actions?: ReactNode
}

export interface FormLayoutGroupProps {
  children: ReactNode
  label: string
}

/**
 * 폼의 필드와 동작을 한 열로 배치한다.
 *
 * <!-- canon:selection source=docs/components/form-layout.md -->
 * ### 언제 쓰나
 * - 폼에서 입력 사이의 간격을 정하고 관련 필드와 마지막 동작을 배치할 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 개별 입력의 라벨, 설명, 오류를 연결할 때는 {@link Field} 또는 입력 컴포넌트 자체의 prop을 씁니다.
 * <!-- /canon:selection -->
 */
export function FormLayout({ children, gap = '100', actions }: FormLayoutProps) {
  return (
    <div className="canon-form-layout" data-gap={gap}>
      {children}
      {actions != null && <div className="canon-form-layout-actions">{actions}</div>}
    </div>
  )
}

/** 관련 필드를 읽히는 이름이 있는 그룹으로 묶는다. */
export function FormLayoutGroup({ children, label }: FormLayoutGroupProps) {
  if (!label?.trim()) {
    throw new Error('FormLayoutGroup requires a visible label')
  }

  return (
    <fieldset className="canon-form-layout-group">
      <legend className="canon-form-layout-legend">{label}</legend>
      <div className="canon-form-layout-fields">{children}</div>
    </fieldset>
  )
}
