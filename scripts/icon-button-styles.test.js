const assert = require('node:assert/strict')
const { readFile } = require('node:fs/promises')
const path = require('node:path')
const test = require('node:test')

test('IconButton removes the shared size padding and derives width from height', async () => {
  const css = await readFile(path.join(__dirname, '../packages/react/src/components/button/button.css'), 'utf8')

  // shortcut: jsdom은 크기를 계산하지 않아 공통 크기 규칙 뒤의 CSS만 검사한다. 브라우저 테스트가 생기면 실측으로 바꾼다.
  assert.match(css, /\.canon-button\[data-size="xs"\][\s\S]*?\.canon-button\.canon-icon-button\s*\{\s*width:\s*auto;\s*aspect-ratio:\s*1;\s*padding:\s*0;\s*\}/)
})
