'use client'

import { SegmentedControl, SegmentedControlOption, Tab, TabList, TabPanel, Tabs, ToggleButton } from '@canon/react'
import { useEffect, useState } from 'react'
import { choiceSizes, getChoicePlaygroundModel } from '../lib/choice-playground.mjs'

export function TabsPlayground() {
  return <ChoicePlayground component="tabs" />
}

export function SegmentedControlPlayground() {
  return <ChoicePlayground component="segmented-control" />
}

export function ToggleButtonPlayground() {
  return <ChoicePlayground component="toggle-button" />
}

function ChoicePreview({ name, size, label, items }) {
  if (name === 'Tabs') {
    return (
      <Tabs size={size} defaultValue={items[0].id}>
        <TabList aria-label={label}>
          {items.map(({ id, label, disabled }) => <Tab key={id} id={id} disabled={disabled}>{label}</Tab>)}
        </TabList>
        {items.map(({ id, panel }) => <TabPanel key={id} id={id}>{panel}</TabPanel>)}
      </Tabs>
    )
  }
  if (name === 'SegmentedControl') {
    return (
      <SegmentedControl size={size} aria-label={label} defaultValue={items[0].id}>
        {items.map(({ id, label, disabled }) => (
          <SegmentedControlOption key={id} value={id} disabled={disabled}>{label}</SegmentedControlOption>
        ))}
      </SegmentedControl>
    )
  }
  return (
    <>
      {items.map(({ id, label, defaultChecked, disabled }) => (
        <ToggleButton key={id} size={size} defaultChecked={defaultChecked} disabled={disabled}>{label}</ToggleButton>
      ))}
    </>
  )
}

function ChoicePlayground({ component }) {
  const [size, setSize] = useState('md')
  const [dark, setDark] = useState(false)
  const [resetCount, setResetCount] = useState(0)
  const [copyStatus, setCopyStatus] = useState('Copy JSX')
  const model = getChoicePlaygroundModel(component, size, dark)

  useEffect(() => {
    const root = document.documentElement
    const previousTheme = root.getAttribute('data-theme')
    root.setAttribute('data-theme', model.theme)
    return () => {
      if (previousTheme === null) root.removeAttribute('data-theme')
      else root.setAttribute('data-theme', previousTheme)
    }
  }, [model.theme])

  function reset() {
    setSize('md')
    setDark(false)
    setResetCount((count) => count + 1)
    setCopyStatus('Copy JSX')
  }

  async function copyJsx() {
    try {
      await navigator.clipboard.writeText(model.jsx)
      setCopyStatus('Copied')
    } catch {
      setCopyStatus('Copy failed')
    }
  }

  return (
    <section className="playground" aria-label={`${model.name} playground`}>
      <div className="playground-layout">
        <div className="playground-controls">
          <label>
            Size
            <select value={size} onChange={(event) => {
              setSize(event.target.value)
              setCopyStatus('Copy JSX')
            }}>
              {choiceSizes.map((size) => <option key={size} value={size}>{size}</option>)}
            </select>
          </label>
          <label>
            <input type="checkbox" checked={dark} onChange={(event) => setDark(event.target.checked)} />
            Dark theme
          </label>
          <div className="playground-actions">
            <button type="button" onClick={reset}>Reset</button>
            <button type="button" onClick={copyJsx}>{copyStatus}</button>
            <span className="sr-only" role="status">{copyStatus === 'Copy JSX' ? '' : copyStatus}</span>
          </div>
        </div>
        <div className="playground-preview">
          <div className="playground-preview-toolbar">
            <span>Preview</span>
            <span>{model.theme} theme</span>
          </div>
          <div className={`playground-preview-stage playground-${component}-stage`}>
            <ChoicePreview key={resetCount} {...model} />
          </div>
        </div>
      </div>
      <pre className="playground-code"><code>{model.jsx}</code></pre>
    </section>
  )
}
