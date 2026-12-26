import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { promisify } from 'node:util'

const run = promisify(execFile)
const cli = path.join(import.meta.dirname, 'cli.mjs')

test('--root를 주면 그 폴더의 drafts/에서 시안을 만들고 dist/에 쓴다', async () => {
  const root = mkdtempSync(path.join(os.tmpdir(), 'outside-drafts-'))
  try {
    await run(process.execPath, [cli, 'new', 'sample-screen', '--root', root])
    for (const id of ['a', 'b']) {
      const file = path.join(root, `drafts/sample-screen/${id}.tsx`)
      const source = readFileSync(file, 'utf8')
      assert.match(source, /from '@canon\/drafts\/src\/kit'/)
      writeFileSync(file, source.replace("{ title: '', idea: '', tradeoff: '' }", "{ title: '제목', idea: '생각', tradeoff: '약점' }"))
    }
    const { stdout } = await run(process.execPath, [cli, 'build', 'sample-screen'], { env: { ...process.env, CANON_DRAFTS_ROOT: root } })
    assert.match(stdout, /검사 통과/)
    assert.ok(existsSync(path.join(root, 'dist/sample-screen/index.html')))
    await assert.rejects(run(process.execPath, [cli, 'check', 'parts/badge', '--root', root]), /Canon의 parts/)
  } finally {
    rmSync(root, { recursive: true })
  }
})
