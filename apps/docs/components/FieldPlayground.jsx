'use client'

import { Field } from '@canon/react'
import { useEffect, useState } from 'react'
import { fieldPlaygroundStates, getFieldPlaygroundModel } from '../lib/field-playground.mjs'

export function FieldPlayground() {
  const [state, setState] = useState('basic')
  const [dark, setDark] = useState(false)
  const [resetCount, setResetCount] = useState(0)
  const [copyStatus, setCopyStatus] = useState('Copy JSX')
  const { fieldProps, defaultValue, theme, jsx } = getFieldPlaygroundModel(state, dark)

  useEffect(() => {
    const root = document.documentElement
    const previousTheme = root.getAttribute('data-theme')
    root.setAttribute('data-theme', theme)
    return () => {
      if (previousTheme === null) root.removeAttribute('data-theme')
      else root.setAttribute('data-theme', previousTheme)
    }
  }, [theme])

  function reset() {
    setState('basic')
    setDark(false)
    setResetCount((count) => count + 1)
    setCopyStatus('Copy JSX')
  }

  async function copyJsx() {
    try {
      await navigator.clipboard.writeText(jsx)
      setCopyStatus('Copied')
    } catch {
      setCopyStatus('Copy failed')
    }
  }

  return (
    <section className="playground" aria-label="Field playground">
      <div className="playground-layout">
        <div className="playground-controls">
          <label>
            상태
            <select value={state} onChange={(event) => {
              setState(event.target.value)
              setCopyStatus('Copy JSX')
            }}>
              {Object.entries(fieldPlaygroundStates).map(([value, { title }]) => (
                <option key={value} value={value}>{title}</option>
              ))}
            </select>
          </label>
          <label>
            <input type="checkbox" checked={dark} onChange={(event) => setDark(event.target.checked)} />
            Dark theme
          </label>
          <div className="playground-actions">
            <button type="button" onClick={reset}>Reset</button>
            <button type="button" onClick={copyJsx}>{copyStatus}</button>
            <span className="sr-only" role="status">
              {copyStatus === 'Copy JSX' ? '' : copyStatus}
            </span>
          </div>
        </div>
        <div className="playground-preview">
          <div className="playground-preview-toolbar">
            <span>Preview</span>
            <span>{theme} theme</span>
          </div>
          <div className="playground-preview-stage playground-field-stage">
            <Field {...fieldProps}>
              {(controlProps) => (
                <input
                  {...controlProps}
                  key={`${state}-${resetCount}`}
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
      <pre className="playground-code"><code>{jsx}</code></pre>
    </section>
  )
}
