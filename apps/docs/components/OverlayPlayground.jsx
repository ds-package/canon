'use client'

import { useEffect, useState } from 'react'

export function OverlayPlayground({ children, jsx, name }) {
  const [theme, setTheme] = useState('light')

  useEffect(() => {
    const root = document.documentElement
    const previousTheme = root.getAttribute('data-theme')
    root.setAttribute('data-theme', theme)
    return () => {
      if (previousTheme === null) root.removeAttribute('data-theme')
      else root.setAttribute('data-theme', previousTheme)
    }
  }, [theme])

  return (
    <section className="playground" aria-labelledby={`${name}-playground-title`}>
      <h2 id={`${name}-playground-title`}>Playground</h2>
      <div className="playground-preview">
        <div className="playground-preview-toolbar">
          <label>
            테마{' '}
            <select value={theme} onChange={(event) => setTheme(event.target.value)}>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </label>
        </div>
        <div className={`playground-preview-stage playground-${name}-stage`}>{children}</div>
      </div>
      <pre className="playground-code"><code>{jsx}</code></pre>
    </section>
  )
}
