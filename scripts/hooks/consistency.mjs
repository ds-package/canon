#!/usr/bin/env node
// Claude Code hook에서 실행하는 빠른 정합성 검사다.
// `pnpm check` 중 몇 초 안에 끝나는 두 검사(문서 검증, 선택 주석 최신성)만 실행한다.
// 실패 내용은 hook JSON의 `decision: "block"`과 `reason`으로 에이전트에게 돌려준다.
//
// 사용:
//   node scripts/hooks/consistency.mjs post   # PostToolUse(Edit|Write|MultiEdit)
//   node scripts/hooks/consistency.mjs stop   # Stop
import { execFileSync } from 'node:child_process'
import { existsSync, realpathSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import { isCheckedPath } from '../docs/inputs.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

// 검증기가 읽는 경로(`scripts/docs/inputs.mjs`의 CHECKED_PATHS와 모든 AGENTS.md)의 파일이 바뀌면 검사한다.
// `.omc`, `node_modules` 같은 segment 아래와 저장소 밖 경로는 감시하지 않는다.
export function isWatched(relativePath) {
  if (path.isAbsolute(relativePath)) return false
  return isCheckedPath(relativePath.split(path.sep).join('/'))
}

// symlink를 거친 경로(macOS의 /tmp → /private/tmp 등)도 저장소 상대 경로로 바꾼다. 지워진 파일이면 부모 디렉터리로 푼다.
function repoRelative(filePath) {
  const absolute = path.resolve(filePath)
  let real
  try {
    real = realpathSync(absolute)
  } catch {
    try {
      real = path.join(realpathSync(path.dirname(absolute)), path.basename(absolute))
    } catch {
      real = absolute
    }
  }
  return path.relative(realpathSync(ROOT), real)
}

async function readStdin() {
  let data = ''
  for await (const chunk of process.stdin) data += chunk
  try {
    return data ? JSON.parse(data) : {}
  } catch {
    return {}
  }
}

function emit(output) {
  process.stdout.write(`${JSON.stringify(output)}\n`)
}

// typescript가 설치되지 않은 checkout(의존성 설치 전이나 registry 접근이 제한된 환경)에서는 검사를 건너뛴다.
// 경고는 세션마다 한 번만 보여 준다. session_id가 없으면 hook을 실행한 부모 프로세스(Claude Code) 단위로 한 번이다.
function warnMissingDependencies(sessionId) {
  const marker = path.join(os.tmpdir(), `canon-consistency-skip-${sessionId ?? `ppid-${process.ppid}`}`)
  if (existsSync(marker)) return
  writeFileSync(marker, '')
  emit({
    systemMessage:
      'Canon 정합성 hook: typescript가 설치되지 않아 검사를 건너뛰었다. `pnpm install` 뒤에 동작한다. CI의 `pnpm check`는 그대로 검사한다.',
  })
}

function hasTypeScript() {
  try {
    createRequire(path.join(ROOT, 'package.json')).resolve('typescript')
    return true
  } catch {
    return false
  }
}

export async function runChecks(root = ROOT) {
  const { validateDocs } = await import(pathToFileURL(path.join(root, 'scripts/docs/validate.mjs')).href)
  const { syncComments } = await import(pathToFileURL(path.join(root, 'scripts/docs/sync-comments.mjs')).href)
  const problems = [...(await validateDocs(root))]
  const { errors, stale } = await syncComments(root, { check: true })
  problems.push(...errors, ...stale)
  if (stale.length) problems.push('선택 주석이 문서와 다르다. 영역을 손으로 고치지 말고 `pnpm sync:comments`를 실행한다.')
  return problems
}

// Stop에서는 작업 트리에 감시 경로 변경이 있을 때만 검사한다.
function changedWatchedFiles(root) {
  try {
    // `-z`는 비ASCII 경로를 따옴표와 escape 없이 그대로 내보낸다. rename과 copy는 새 경로 뒤에 원래 경로가 한 항목 더 온다.
    const entries = execFileSync('git', ['status', '--porcelain', '-z', '--untracked-files=all'], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).split('\0')
    const files = []
    for (let index = 0; index < entries.length; index += 1) {
      const entry = entries[index]
      if (!entry) continue
      files.push(entry.slice(3))
      if (/[RC]/.test(entry.slice(0, 2))) index += 1
    }
    return files.filter(isWatched)
  } catch {
    // shortcut: git을 쓸 수 없으면 변경이 있다고 보고 검사한다.
    return ['(git status 실패)']
  }
}

async function main() {
  const mode = process.argv[2]
  const input = await readStdin()

  if (mode === 'post') {
    const filePath = input.tool_input?.file_path ?? input.tool_response?.filePath
    if (!filePath || !isWatched(repoRelative(filePath))) return
  } else if (mode === 'stop') {
    // Stop hook이 이미 한 번 막았다면 같은 이유로 무한히 막지 않는다.
    if (input.stop_hook_active) return
    if (changedWatchedFiles(ROOT).length === 0) return
  } else {
    process.stderr.write('usage: consistency.mjs post|stop\n')
    process.exitCode = 2
    return
  }

  if (!hasTypeScript()) {
    warnMissingDependencies(input.session_id)
    return
  }

  let problems
  try {
    problems = await runChecks(ROOT)
  } catch (error) {
    // 검사기 자체가 실패하면(예: playground 모듈의 구문 오류로 동적 import 실패) 통과로 보지 않고 막는다.
    const summary = error instanceof Error ? `${error.name}: ${error.message.split('\n')[0]}` : String(error)
    problems = [`검사기가 예외로 중단되었다. ${summary}`]
  }
  if (problems.length === 0) return

  const header =
    mode === 'post'
      ? 'Canon 정합성 검사 실패. 이 변경과 짝을 이루는 문서, 타입, 생성 영역을 같은 변경에서 고친다.'
      : 'Canon 정합성 검사 실패. 끝내기 전에 아래 오류를 고친다.'
  emit({ decision: 'block', reason: [header, ...problems.map((p) => `- ${p}`)].join('\n') })
}

// symlink를 거친 경로(macOS의 /var → /private/var 등)로 실행해도 직접 실행으로 본다.
if (process.argv[1] && realpathSync(path.resolve(process.argv[1])) === fileURLToPath(import.meta.url)) {
  await main()
}
