import { constants, promises as fs } from 'fs'
import { randomUUID } from 'node:crypto'
import path from 'path'
import { createRequire } from 'module'
import pc from 'picocolors'

const LEGACY_BUILD_CONTENT = `import { buildTokens } from '@canon/tokens/build'
import StyleDictionary from 'style-dictionary'
import { copyFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const local = (relative) => fileURLToPath(new URL(relative, import.meta.url))

// Build outputs stay in canon/dist; only the stylesheet is copied into the app source.
await buildTokens({ source: local('./tokens/**/*.json'), outDir: local('./dist/'), StyleDictionary })
await mkdir(local('../src/styles/'), { recursive: true })
await copyFile(local('./dist/css/variables.css'), local('../src/styles/canon-variables.css'))
`

const BUILD_CONTENT = `import { buildTokens } from '@canon/tokens/build'
import StyleDictionary from 'style-dictionary'
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const local = (relative) => fileURLToPath(new URL(relative, import.meta.url))

// Keep the generated CSS in canon/dist and create the app's stylesheet once.
await buildTokens({ source: local('./tokens/**/*.json'), outDir: local('./dist/'), StyleDictionary })
await mkdir(local('../src/styles/'), { recursive: true })
try {
  await writeFile(
    local('../src/styles/canon-variables.css'),
    '@import "../../canon/dist/css/variables.css";\\n',
    { flag: 'wx' },
  )
} catch (error) {
  if (error.code !== 'EEXIST') throw error
}
`

export async function eject(_args: string[]) {
  const cwd = process.cwd()
  const targetDir = path.join(cwd, 'canon/tokens')
  console.log(pc.bold(pc.cyan('\n  Canon Design System — Eject\n')))

  let tokensSourceDir: string
  try {
    // npx installs the CLI elsewhere; resolve the tokens installed by this project.
    const require = createRequire(path.join(cwd, 'package.json'))
    tokensSourceDir = path.dirname(require.resolve('@canon/tokens/tokens/color.json'))
  } catch {
    return fail('@canon/tokens가 설치되지 않았거나 현재 CLI와 호환되지 않습니다. pnpm add @canon/tokens@latest로 설치·업데이트하세요.')
  }

  const files = (await fs.readdir(tokensSourceDir)).filter((file) => file.endsWith('.json'))
  if (!files.length) return fail('@canon/tokens 원본 JSON 파일이 없습니다.')
  const tokensPackage = JSON.parse(await fs.readFile(path.join(tokensSourceDir, '../package.json'), 'utf-8'))
  const styleDictionary = `style-dictionary@${tokensPackage.peerDependencies['style-dictionary']}`
  await fs.mkdir(targetDir, { recursive: true })

  for (const file of files) {
    const dest = path.join(targetDir, file)
    try {
      await fs.copyFile(path.join(tokensSourceDir, file), dest, constants.COPYFILE_EXCL)
      console.log(`  ${pc.green('✓')} canon/tokens/${file} 복사`)
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error
      console.log(`  ${pc.yellow('!')} canon/tokens/${file} 이미 존재합니다. 건너뜀.`)
    }
  }

  const buildFile = path.join(cwd, 'canon/build.mjs')
  let buildCommand = 'node canon/build.mjs'
  let existing: string | null | undefined
  try {
    existing = (await fs.lstat(buildFile)).isFile() ? await fs.readFile(buildFile, 'utf8') : null
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
  }
  if (existing === undefined || existing === LEGACY_BUILD_CONTENT) {
    const temporary = path.join(path.dirname(buildFile), `.eject-${randomUUID()}`)
    const handle = await fs.open(temporary, 'wx')
    let backup: string | undefined
    let moved = false
    let installed = false
    const cleanup = (error: unknown) => console.warn(error)
    try {
      try {
        await handle.writeFile(BUILD_CONTENT)
      } catch (error) {
        await handle.close().catch(cleanup)
        throw error
      }
      await handle.close()
      if (existing === LEGACY_BUILD_CONTENT) {
        backup = path.join(await fs.mkdtemp(path.join(path.dirname(buildFile), '.eject-backup-')), 'build.mjs')
        await fs.rename(buildFile, backup)
        moved = true
        const stat = await fs.lstat(backup)
        if (!stat.isFile() || await fs.readFile(backup, 'utf8') !== LEGACY_BUILD_CONTENT) {
          existing = null
        } else {
          await fs.chmod(temporary, stat.mode & 0o777)
        }
      }
      if (existing !== null) {
        try {
          await fs.link(temporary, buildFile)
          installed = true
          console.log(`  ${pc.green('✓')} canon/build.mjs ${moved ? '업데이트' : '생성'}`)
        } catch (error) {
          if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error
          existing = null
        }
      }
    } finally {
      if (backup) {
        if (moved && !installed) {
          try {
            await fs.link(backup, buildFile)
            moved = false
          } catch (error) {
            if ((error as NodeJS.ErrnoException).code !== 'EEXIST') cleanup(error)
          }
        }
        if (moved) {
          // An editor holding the original open can still write to this backup.
          console.log(`  원본 빌드 스크립트 보관: ${path.relative(cwd, backup)}`)
        } else {
          await fs.rm(path.dirname(backup), { recursive: true, force: true }).catch(cleanup)
        }
      }
      await fs.rm(temporary, { force: true }).catch(cleanup)
    }
  }
  if (existing !== undefined && existing !== BUILD_CONTENT && existing !== LEGACY_BUILD_CONTENT) {
    buildCommand = '기존 canon/build.mjs가 CSS를 덮어쓰는지 확인한 뒤 실행하세요.'
    console.log(`  ${pc.yellow('!')} 사용자 빌드 스크립트를 유지합니다.`)
  }

  console.log(`
  ${pc.bold('Eject 완료!')}

  1. 빌드 도구 설치:
     pnpm add -D '${styleDictionary}'

  2. 토큰 빌드:
     ${buildCommand}

  3. canon/tokens/ 안의 JSON 파일을 수정하고 다시 빌드하세요.
     새 프로젝트에서는 src/styles/canon-variables.css를 프로젝트 엔트리에서 임포트하세요.
     이 파일이 이미 있다면 내용을 유지하고, 필요한 경우 기존 파일의 맨 위에
     @import "../../canon/dist/css/variables.css"; 를 추가하세요.
     공유 빌드 도구를 사용하므로 @canon/tokens는 계속 설치해 두세요.
  `)
}

// Expected user-facing failures: message only, non-zero exit. Unexpected errors keep their stack.
function fail(message: string) {
  console.error(`  ${pc.red('✗')} ${message}`)
  process.exitCode = 1
}
