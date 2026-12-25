'use client'

import { Button, Field, NumberField, Select, SelectItem, TextArea, TextField } from '@canon/react'
import { useEffect, useState } from 'react'
import { fieldPlaygroundStates, getFieldPlaygroundModel } from '../lib/field-playground.mjs'

export function FieldPlayground() {
  const [size, setSize] = useState('lg')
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
    setSize('lg')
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
      <section className="playground-preview" aria-label="입력 크기 비교">
        <div className="playground-controls">
          <label>
            비교 크기
            <select value={size} onChange={(event) => setSize(event.target.value)}>
              {['sm', 'md', 'lg', 'xl'].map((value) => (
                <option key={value} value={value}>{value}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="playground-input-size-stage">
          {[size, 'xl'].map((value, index) => (
            <div className="playground-input-size-column" key={index}>
              <div><TextField label={`TextField · ${value}`} size={value} placeholder="이메일" /></div>
              <div><TextArea label={`TextArea · ${value}`} size={value} rows={2} placeholder="메모" /></div>
              <div>
                <Select label={`Select · ${value}`} size={value} placeholder="도시 선택">
                  <SelectItem id="seoul">서울</SelectItem>
                  <SelectItem id="busan">부산</SelectItem>
                </Select>
              </div>
              <div><NumberField label={`NumberField · ${value}`} size={value} defaultValue={1} /></div>
            </div>
          ))}
          <Button size="xl">Button · xl</Button>
        </div>
      </section>
    </section>
  )
}
