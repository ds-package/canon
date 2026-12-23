'use client'

import { Field } from '@canon/react'
import { useState } from 'react'
import { fieldPlaygroundStates, getFieldPlaygroundModel } from '../lib/field-playground.mjs'

export function FieldPlayground() {
  const [state, setState] = useState('basic')
  const { fieldProps, defaultValue } = getFieldPlaygroundModel(state)

  return (
    <section className="playground" aria-label="Field playground">
      <div className="playground-layout">
        <div className="playground-controls">
          <label>
            상태
            <select value={state} onChange={(event) => setState(event.target.value)}>
              {Object.entries(fieldPlaygroundStates).map(([value, { title }]) => (
                <option key={value} value={value}>{title}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="playground-preview">
          <div className="playground-preview-stage playground-field-stage">
            <Field label="이메일" {...fieldProps}>
              {(controlProps) => (
                <input
                  {...controlProps}
                  key={state}
                  className="canon-text-field-input"
                  data-size="md"
                  type="email"
                  placeholder="lou@example.com"
                  defaultValue={defaultValue}
                />
              )}
            </Field>
          </div>
        </div>
      </div>
    </section>
  )
}
