const assert = require('node:assert/strict')
const { readFile } = require('node:fs/promises')
const path = require('node:path')
const test = require('node:test')

test('corner smoothing covers the component selectors that declare a corner radius', async () => {
  const reactDir = path.join(__dirname, '../packages/react')
  const stylesheet = await readFile(path.join(reactDir, 'styles.css'), 'utf8')
  const imports = [...stylesheet.matchAll(/@import "([^"]+)";/g)].map(([, file]) => file)
  const sheets = await Promise.all(imports.map(async (file) => {
    const source = await readFile(path.join(reactDir, file), 'utf8')
    return source.replace(/\/\*[\s\S]*?\*\//g, '')
  }))
  const css = sheets.join('\n')
  const corners = sheets[imports.indexOf('./src/styles/corners.css')] ?? ''

  // shortcut: 현재의 평평한 컴포넌트 규칙과 :where 목록을 읽는다. 이 선언에 CSS 중첩을 쓰면 파서로 바꾼다.
  const selectors = (groups) => new Set(groups.flatMap((group) => group.split(',').map((selector) => (
    selector.trim()
      .replace(/:not\(\[data-(?:shape|selection-mode)="[^"]+"\]\)/g, '')
      .replace(/^\.canon-tabs\[data-size="[^"]+"\]\s+/, '')
      .replace(/^\.canon-selectable-card\s+(?=\.canon-selectable-card-indicator$)/, '')
      .replace(/\[data-shape="rectangle"\]/g, '')
      .replace(/\[data-size(?:="[^"]+")?\]/g, '')
  ))))

  const radii = [...css.matchAll(/([^{}]+)\{[^{}]*--canon-corner-radius\s*:/g)].map(([, group]) => group)
  const coverage = corners.match(/:where\(([^{}]*?)\)\s*\{[^{}]*--canon-corner-rendered-radius\s*:/)
  assert.ok(coverage, '공개 CSS에 모서리 보정 규칙이 있어야 한다')
  assert.deepEqual(selectors([coverage[1]]), selectors(radii))
})
