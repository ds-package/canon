import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cp, mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises'
import { existsSync, realpathSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { isWatched, runChecks } from './consistency.mjs'

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const HOOK = path.join(REPO, 'scripts/hooks/consistency.mjs')

test('watches the inputs of the docs validator and the validator itself', () => {
  for (const file of [
    'DESIGN.md',
    'docs/components/button.md',
    'docs/decisions/mobile-foundation.md',
    'apps/docs/lib/button-playground.mjs',
    'packages/react/src/Button.tsx',
    'packages/react/styles.css',
    'packages/tokens/tokens/semantic.json',
    'packages/tokens/scripts/build.js',
    'scripts/docs/validate.mjs',
    'scripts/docs/inputs.mjs',
    'packages/tokens/scripts/build-mobile.js',
    'packages/react/AGENTS.md',
    'AGENTS.md',
    'evals/agent-usage/tools/grade_use.py',
    '.github/workflows/ci.yml',
    '.claude/settings.json',
    path.join('packages', 'react', 'src', 'Button.tsx'),
  ]) {
    assert.equal(isWatched(file), true, file)
  }
  for (const file of [
    'README.md',
    'DESIGN.md.bak',
    'packages/react/package.json',
    '.claude/settings.local.json',
    'docs/.omc/state/notes.json',
    'packages/react/node_modules/x/index.js',
    '../canon/docs/components/button.md',
    '/abs/docs/components/button.md',
  ]) {
    assert.equal(isWatched(file), false, file)
  }
})

// 저장소의 검사기 두 개와 hook을 임시 root로 복사한다. 복사한 hook은 그 root를 ROOT로 검사한다.
// typescript를 찾도록 저장소 node_modules를 연결한다. `typescript: false`면 연결하지 않는다.
async function hookFixture(t, { typescript = true } = {}) {
  // hook의 ROOT는 실제 경로이므로 비교할 경로도 실제 경로로 만든다(macOS tmpdir는 symlink다).
  const root = realpathSync(await mkdtemp(path.join(tmpdir(), 'canon-hook-')))
  t.after(() => rm(root, { recursive: true, force: true }))
  for (const file of ['scripts/docs/validate.mjs', 'scripts/docs/sync-comments.mjs', 'scripts/docs/inputs.mjs', 'scripts/hooks/consistency.mjs']) {
    await cp(path.join(REPO, file), path.join(root, file))
  }
  if (typescript) await symlink(path.join(REPO, 'node_modules'), path.join(root, 'node_modules'), 'dir')
  return root
}

const runHook = (root, mode, input) =>
  spawnSync(process.execPath, [path.join(root, 'scripts/hooks/consistency.mjs'), mode], {
    input: JSON.stringify(input),
    encoding: 'utf8',
  })

const git = (root, ...args) =>
  execFileSync('git', ['-c', 'user.email=hook@example.com', '-c', 'user.name=hook', ...args], { cwd: root, stdio: 'pipe' })

test('runChecks reports docs validation errors and stale selection comments with the fix', async (t) => {
  const root = await hookFixture(t)
  await mkdir(path.join(root, 'docs/components'), { recursive: true })
  await mkdir(path.join(root, 'packages/react/src'), { recursive: true })
  await writeFile(
    path.join(root, 'docs/components/field.md'),
    '# Field\n\n## 선택\n\n### 언제 쓰나\n\n- 값을 입력할 때 쓴다.\n\n### 쓰지 않는 경우\n\n- 목록에서 고르면 Select를 쓴다.\n',
  )
  await writeFile(
    path.join(root, 'packages/react/src/Field.tsx'),
    '/**\n * 필드다.\n *\n * <!-- canon:selection source=docs/components/field.md -->\n * ### 언제 쓰나\n * - 오래된 문장이다.\n *\n * ### 쓰지 않는 경우\n * - 오래된 문장이다.\n * <!-- /canon:selection -->\n */\nexport function Field() { return null }\n',
  )

  const problems = await runChecks(root)
  assert.ok(problems.includes('DESIGN.md: missing route document'), problems.join('\n'))
  assert.ok(problems.includes('packages/react/src/Field.tsx: Field selection comment differs from docs/components/field.md'), problems.join('\n'))
  assert.equal(problems.at(-1), '선택 주석이 문서와 다르다. 영역을 손으로 고치지 말고 `pnpm sync:comments`를 실행한다.')
})

test('post mode ignores edits outside the watched paths and rejects unknown modes', () => {
  const ignored = spawnSync(process.execPath, [HOOK, 'post'], {
    input: JSON.stringify({ tool_input: { file_path: path.join(REPO, 'README.md') } }),
    encoding: 'utf8',
  })
  assert.equal(ignored.status, 0)
  assert.equal(ignored.stdout, '')

  const unknown = spawnSync(process.execPath, [HOOK, 'other'], { input: '', encoding: 'utf8' })
  assert.equal(unknown.status, 2)
  assert.match(unknown.stderr, /usage: consistency\.mjs post\|stop/)
})

test('stop mode blocks when a watched path changed, including non-ASCII paths, and respects stop_hook_active', async (t) => {
  const root = await hookFixture(t)
  git(root, 'init', '-q')
  git(root, 'add', 'scripts')
  git(root, 'commit', '-qm', 'init')

  const clean = runHook(root, 'stop', {})
  assert.equal(clean.status, 0)
  assert.equal(clean.stdout, '')

  await mkdir(path.join(root, 'docs'), { recursive: true })
  await writeFile(path.join(root, 'docs/한글 문서.md'), '# 한글\n')
  const blocked = runHook(root, 'stop', {})
  assert.equal(blocked.status, 0)
  const output = JSON.parse(blocked.stdout)
  assert.equal(output.decision, 'block')
  assert.match(output.reason, /^Canon 정합성 검사 실패\. 끝내기 전에/)
  assert.match(output.reason, /- DESIGN\.md: missing route document/)

  const repeated = runHook(root, 'stop', { stop_hook_active: true })
  assert.equal(repeated.status, 0)
  assert.equal(repeated.stdout, '')
})

test('post mode turns a validator exception into a block with the error summary', async (t) => {
  const root = await hookFixture(t)
  await writeFile(path.join(root, 'scripts/docs/broken.mjs'), 'export const = 1\n')
  await writeFile(
    path.join(root, 'scripts/docs/validate.mjs'),
    "export async function validateDocs() { await import('./broken.mjs'); return [] }\n",
  )
  const result = runHook(root, 'post', { tool_input: { file_path: path.join(root, 'docs/components/button.md') } })
  assert.equal(result.status, 0)
  const output = JSON.parse(result.stdout)
  assert.equal(output.decision, 'block')
  assert.match(output.reason, /^Canon 정합성 검사 실패\. 이 변경과 짝을 이루는/)
  assert.match(output.reason, /- 검사기가 예외로 중단되었다\. SyntaxError: /)
})

test('warns once per session when typescript is not installed', async (t) => {
  const root = await hookFixture(t, { typescript: false })
  const sessionId = `test-${process.pid}-${Date.now()}`
  const marker = path.join(tmpdir(), `canon-consistency-skip-${sessionId}`)
  t.after(() => rm(marker, { force: true }))
  const input = { session_id: sessionId, tool_input: { file_path: path.join(root, 'docs/components/button.md') } }

  const first = runHook(root, 'post', input)
  assert.equal(first.status, 0)
  assert.match(JSON.parse(first.stdout).systemMessage, /typescript가 설치되지 않아 검사를 건너뛰었다/)
  assert.ok(existsSync(marker))

  const second = runHook(root, 'post', input)
  assert.equal(second.status, 0)
  assert.equal(second.stdout, '')
})
