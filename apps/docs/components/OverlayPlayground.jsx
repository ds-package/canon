'use client'


export function OverlayPlayground({ children, jsx, name }) {

  return (
    <section className="playground" aria-labelledby={`${name}-playground-title`}>
      <h2 id={`${name}-playground-title`}>Playground</h2>
      <div className="playground-preview">
        <div className={`playground-preview-stage playground-${name}-stage`}>{children}</div>
      </div>
      <pre className="playground-code"><code>{jsx}</code></pre>
    </section>
  )
}
