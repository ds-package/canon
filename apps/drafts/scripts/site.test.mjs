import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { build } from 'esbuild'
import { chosenParts, siteEntry, siteProblem } from './site.mjs'

const config = { chosen: 'a', states: [{ id: 'default', label: '내부 상태 이름' }], site: { title: '제목', description: '설명' } }

test('고른 방향과 소개 글이 있는 화면만 사이트로 만든다', () => {
  assert.equal(siteProblem({ isPart: false, config }), '')
  assert.match(siteProblem({ isPart: true, config }), /화면 시안/)
  assert.match(siteProblem({ isPart: false, config: { ...config, chosen: null } }), /고른 방향/)
  assert.match(siteProblem({ isPart: false, config: { ...config, site: { title: '제목' } } }), /description/)
})

async function bundle(chosen) {
  const dir = realpathSync(mkdtempSync(path.join(os.tmpdir(), 'canon-site-')))
  try {
    const partsDir = path.join(dir, 'parts')
    const note = path.join(partsDir, 'note')
    mkdirSync(note, { recursive: true })
    writeFileSync(path.join(dir, 'site.tsx'), 'export const mountSite = (...args) => console.log(args)')
    writeFileSync(path.join(dir, 'a.tsx'), `import { Note } from './parts/note'
export const meta = { tradeoff: '화면의 약점' }
export default () => <main><Note /></main>`)
    writeFileSync(path.join(note, 'part.json'), JSON.stringify({ name: 'Note', chosen }))
    writeFileSync(path.join(note, 'index.tsx'), `import * as a from './a'
import * as b from './b'
export const Note = [a, b]`)
    for (const id of ['a', 'b']) writeFileSync(path.join(note, `${id}.tsx`), `export const meta = { tradeoff: '후보 ${id}의 약점' }
export default () => <p>후보 ${id}의 모양</p>`)
    const result = await build({
      stdin: { contents: siteEntry({ config, file: path.join(dir, 'a.tsx') }), resolveDir: dir, loader: 'tsx' },
      bundle: true, write: false, jsx: 'automatic', charset: 'utf8', logLevel: 'silent', format: 'esm',
      external: ['react/jsx-runtime'], plugins: [chosenParts(partsDir)],
    })
    return result.outputFiles[0].text
  } finally {
    rmSync(dir, { recursive: true })
  }
}

test('고른 후보만 남고 다른 후보와 내부 설명은 빠진다', async () => {
  const output = await bundle('a')
  assert.match(output, /후보 a의 모양/)
  assert.doesNotMatch(output, /후보 b|약점|내부 상태 이름/)
})

test('고르지 않은 부품이 있으면 만들지 않는다', async () => {
  await assert.rejects(bundle(null), /고르지 않은 부품이 있습니다: note/)
})
