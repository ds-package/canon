import { constants, promises as fs } from 'fs'
import path from 'path'
import { createRequire } from 'module'
import pc from 'picocolors'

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

  try {
    await fs.writeFile(path.join(cwd, 'canon/build.mjs'), BUILD_CONTENT, { flag: 'wx' })
    console.log(`  ${pc.green('✓')} canon/build.mjs 생성`)
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error
    console.log(`  ${pc.yellow('!')} canon/build.mjs 이미 존재합니다. 건너뜀.`)
    console.log('  이전 빌드 스크립트가 CSS를 덮어쓰는지 실행 전에 확인하세요.')
  }

  console.log(`
  ${pc.bold('Eject 완료!')}

  1. 빌드 도구 설치:
     pnpm add -D '${styleDictionary}'

  2. 토큰 빌드:
     node canon/build.mjs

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
