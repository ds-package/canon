const assert = require('node:assert/strict')
const { readFile } = require('node:fs/promises')
const path = require('node:path')
const test = require('node:test')

test('IconButton removes the shared size padding and derives width from height', async () => {
  const css = await readFile(path.join(__dirname, '../packages/react/src/components/button/button.css'), 'utf8')

  // shortcut: jsdom은 크기를 계산하지 않아 공통 크기 규칙 뒤의 CSS만 검사한다. 브라우저 테스트가 생기면 실측으로 바꾼다.
  assert.match(css, /\.canon-button\[data-size="xs"\][\s\S]*?\.canon-button\.canon-icon-button\s*\{\s*width:\s*auto;\s*aspect-ratio:\s*1;\s*padding:\s*0;\s*\}/)
})

test('Button md uses Label/15 and leaves ToggleButton md on the base Label/14', async () => {
  const css = await readFile(path.join(__dirname, '../packages/react/src/components/button/button.css'), 'utf8')

  // shortcut: jsdom은 CSS를 적용하지 않아 선택자와 토큰 이름만 검사한다. 브라우저 테스트가 생기면 실측으로 바꾼다.
  assert.match(css, /\.canon-button\s*\{[^}]*font-size:\s*var\(--typography-label-14-font-size\)/)
  assert.match(css, /\.canon-button\[data-size="md"\]:where\(:not\(\.canon-toggle-button\)\)\s*\{[^}]*font-size:\s*var\(--typography-label-15-font-size\);[^}]*line-height:\s*var\(--typography-label-15-line-height\)/)
})
