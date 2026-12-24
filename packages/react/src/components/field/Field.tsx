import { useId, type ReactNode } from 'react'

type FieldControlProps = {
  id: string
  disabled: boolean
  'aria-describedby'?: string
  'aria-invalid'?: true
}

export interface FieldProps {
  label: ReactNode
  description?: ReactNode
  errorMessage?: ReactNode
  invalid?: boolean
  disabled?: boolean
  children: (controlProps: FieldControlProps) => ReactNode
}

function hasContent(content: ReactNode) {
  return content != null && typeof content !== 'boolean' &&
    (typeof content !== 'string' || content.trim() !== '')
}

/**
 * 컨트롤에 보이는 레이블과 설명, 오류 메시지를 연결한다.
 *
 * <!-- canon:selection source=docs/components/field.md -->
 * ### 언제 쓰나
 * - 네이티브 입력이나 직접 만든 컨트롤에 레이블과 검증 메시지가 필요할 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - TextField, Select처럼 레이블과 검증 메시지를 자체적으로 제공하는 컨트롤은 해당 컴포넌트의 prop을 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - `children`이 받은 속성은 네이티브 레이블을 연결할 수 있는 컨트롤 하나에 전달한다.
 * - `invalid`에는 비어 있지 않은 `errorMessage`가 필요하다(throw).
 *
 * ### 예시
 * ```tsx
 * <Field label="이메일">{(props) => <input {...props} type="email" />}</Field>
 * ```
 */
export function Field({ label, description, errorMessage, invalid = false, disabled = false, children }: FieldProps) {
  const id = useId()

  if (!hasContent(label)) {
    throw new Error('Field requires a visible label')
  }
  if (invalid && !hasContent(errorMessage)) {
    throw new Error('Field requires errorMessage when invalid is true')
  }

  const descriptionId = hasContent(description) ? `${id}-description` : undefined
  const errorId = invalid ? `${id}-error` : undefined
  const describedBy = [descriptionId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className="canon-field">
      <label className="canon-field-label" htmlFor={id}>{label}</label>
      {children({ id, disabled, 'aria-describedby': describedBy, 'aria-invalid': invalid || undefined })}
      {descriptionId && <div className="canon-field-description" id={descriptionId}>{description}</div>}
      {errorId && <div className="canon-field-error" id={errorId}>{errorMessage}</div>}
    </div>
  )
}
