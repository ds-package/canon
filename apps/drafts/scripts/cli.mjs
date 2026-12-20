#!/usr/bin/env node
// 사용: pnpm --filter @canon/drafts draft <context|new|check|build|shots|choose|site> [시안 이름 또는 parts/부품 이름] [후보] [--root <폴더>]
// --root(또는 CANON_DRAFTS_ROOT)를 주면 그 폴더의 drafts/에서 화면 시안을 찾고 결과를 그 폴더의 dist/에 쓴다.
// 바깥 시안은 kit, parts, dates를 @canon/drafts/...로 가져온다. 부품은 늘 이 저장소의 parts/에 있다.
import { execFile } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync, copyFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { promisify } from 'node:util'
import { build } from 'esbuild'
import { SELF, checkDirection, tokenNames, typeErrors } from './check.mjs'
import { contextMarkdown } from './context.mjs'
import { chosenParts, siteEntry, siteProblem } from './site.mjs'

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const ROOT = path.resolve(APP, '../..')
const args = process.argv.slice(2)
const rootAt = args.indexOf('--root')
const OUTSIDE = rootAt >= 0 ? args.splice(rootAt, 2)[1] : process.env.CANON_DRAFTS_ROOT
if (rootAt >= 0 && !OUTSIDE) fail('--root 뒤에 시안 폴더를 적습니다')
const HOME = OUTSIDE ? path.resolve(OUTSIDE) : APP
const DRAFTS = path.join(HOME, 'drafts')
const DIST = path.join(HOME, 'dist')
const TOKENS = path.join(ROOT, 'packages/tokens/dist/css/variables.css')
const FONTS = { 400: 'Regular', 500: 'Medium', 600: 'SemiBold', 700: 'Bold' }
const CHROME = process.env.CANON_CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const run = promisify(execFile)
const SCOPE = { kitFile: path.join(APP, 'src/kit.tsx'), partsDir: path.join(APP, 'parts') }
// 바깥 시안의 `@canon/drafts/...`와 react 같은 패키지를 이 앱에서 찾는다.
const RESOLVE = { alias: { [SELF]: APP }, nodePaths: [path.join(APP, 'node_modules')] }

function fail(message) {
  console.error(message)
  process.exit(1)
}

const PARTS = path.join(APP, 'parts')
const THEMES = { tint: ['gray', 'warm'], shape: ['default', 'sharp', 'soft'] }
const ID = /^[a-z0-9][a-z0-9-]*$/

// `parts/<이름>`이면 부품, 그 밖에는 화면 시안이다.
function locate(name) {
  const isPart = name?.startsWith('parts/') ?? false
  const id = isPart ? name.slice('parts/'.length) : name
  if (isPart && OUTSIDE) fail('부품은 Canon의 parts/에서 만들고 고릅니다. --root 없이 실행합니다')
  if (!ID.test(id ?? '')) fail('이름은 영어 소문자, 숫자, -로 적습니다. 부품은 앞에 parts/를 붙입니다')
  const dir = path.join(isPart ? PARTS : DRAFTS, id)
  return { isPart, id, dir, configFile: path.join(dir, isPart ? 'part.json' : 'draft.json') }
}

function load(name) {
  const { isPart, dir, configFile } = locate(name)
  if (!existsSync(configFile)) fail(`${path.relative(process.cwd(), configFile)}이 없습니다`)
  const config = JSON.parse(readFileSync(configFile, 'utf8'))
  if (!config.title || !config.states?.length || !config.directions?.length) fail(`${path.basename(configFile)}에는 title, states, directions가 필요합니다`)
  if (isPart) {
    if (!config.name) fail('part.json에는 name이 필요합니다')
    if (config.directions.length < 2) fail('부품 후보는 2개 이상 그립니다')
    if (!config.directions.includes(config.recommended)) fail('part.json의 recommended는 directions 중 하나입니다')
    if (config.chosen && !config.directions.includes(config.chosen)) fail('part.json의 chosen은 directions 중 하나거나 null입니다')
    for (const file of ['index.tsx', 'sample.tsx']) if (!existsSync(path.join(dir, file))) fail(`parts의 ${file}가 없습니다`)
  }
  if (!isPart && config.chosen && !config.directions.includes(config.chosen)) fail('draft.json의 chosen은 directions 중 하나거나 null입니다')
  for (const [key, value] of Object.entries(config.theme ?? {})) {
    if (!THEMES[key]?.includes(value)) fail(`draft.json의 theme.${key}에 "${value}"를 쓸 수 없습니다. tint는 ${THEMES.tint.join(', ')}, shape는 ${THEMES.shape.join(', ')} 중 하나입니다`)
  }
  if (config.directions.length > 4) fail('방향은 4개까지 그립니다')
  for (const id of [...config.directions, ...config.states.map((state) => state.id)]) {
    if (!/^[a-z0-9][a-z0-9-]*$/.test(id)) fail(`id "${id}"는 영어 소문자, 숫자, -로 적습니다`)
  }
  const files = config.directions.map((id) => path.join(dir, `${id}.tsx`))
  for (const file of files) if (!existsSync(file)) fail(`${path.relative(process.cwd(), file)}가 없습니다`)
  return { name, dir, config, files, isPart }
}

const entry = ({ config, files, dir, isPart }) => [
  ...(isPart ? ["import { createElement as h } from 'react'", `import Sample from ${JSON.stringify(path.join(dir, 'sample.tsx'))}`] : []),
  ...files.map((file, index) => `import D${index}, { meta as m${index} } from ${JSON.stringify(file)}`),
  `export const config = ${JSON.stringify(config)}`,
  `export const directions = [${config.directions.map((id, index) => `{ id: ${JSON.stringify(id)}, meta: m${index}, Component: ${isPart ? `(props) => h(Sample, { ...props, Part: D${index} })` : `D${index}`} }`).join(', ')}]`,
].join('\n')

const bundle = (contents, options) => build({
  stdin: { contents, resolveDir: path.join(APP, 'src'), loader: 'tsx' },
  bundle: true, write: false, jsx: 'automatic', logLevel: 'silent', ...RESOLVE, ...options,
})

// 방향과 상태를 서버 렌더링으로 한 번씩 그려서 Canon 컴포넌트가 던지는 오류와 빈 meta를 찾는다.
// Dialog 안과 넓은 배치는 여기서 그려지지 않는다. 그 부분은 `shots`가 연 상태로 확인한다.
async function renderReport(draft) {
  const outfile = path.join(DIST, draft.name, '.render.mjs')
  const result = await bundle(`${entry(draft)}
    import { createElement } from 'react'
    import { renderToString } from 'react-dom/server'
    import { parts } from './kit'
    export const openParts = parts.filter(({ config }) => !config.chosen).map(({ id }) => id)
    const blank = directions.flatMap(({ id, meta }) => ['title', 'idea', 'tradeoff'].filter((key) => !meta?.[key]?.trim()).map((key) => id + ': meta.' + key + '가 비어 있습니다'))
    export const errors = blank.concat(directions.flatMap(({ id, Component }) => config.states.flatMap(({ id: state }) => {
      try { renderToString(createElement(Component, { state })); return [] }
      catch (error) { return [id + '/' + state + ': ' + error.message] }
    })))`, {
    platform: 'node', format: 'esm', outfile,
    banner: { js: "import { createRequire as __createRequire } from 'node:module'; const require = __createRequire(import.meta.url);" },
  })
  mkdirSync(path.dirname(outfile), { recursive: true })
  writeFileSync(outfile, result.outputFiles[0].contents)
  try {
    const { errors, openParts } = await import(`${pathToFileURL(outfile)}?${Date.now()}`)
    return { errors, openParts }
  } finally {
    rmSync(outfile, { force: true })
  }
}

async function check(draft) {
  const tokens = tokenNames(TOKENS)
  const errors = []
  for (const file of draft.files) {
    const result = checkDirection(file, tokens, SCOPE)
    errors.push(...result.errors)
    if (!draft.isPart) console.log(`${path.basename(file, '.tsx')}: Canon에 없는 부품 ${result.gaps.length ? result.gaps.join(', ') : '없음'}`)
  }
  const extra = draft.isPart ? ['index.tsx', 'sample.tsx'].map((file) => path.join(draft.dir, file)) : []
  for (const file of extra) errors.push(...checkDirection(file, tokens, SCOPE).errors)
  errors.push(...typeErrors([...draft.files, ...extra], path.join(APP, 'tsconfig.json')))
  const report = errors.length ? { errors: [], openParts: [] } : await renderReport(draft)
  errors.push(...report.errors)
  if (errors.length) fail([...new Set(errors)].join('\n'))
  console.log(`검사 통과: 방향 ${draft.files.length}개, 상태 ${draft.config.states.length}개`)
  return report
}

const escapeHtml = (value) => value.replace(/[&<>"]/g, (character) => `&#${character.charCodeAt(0)};`)

async function buildDraft(draft) {
  await check(draft)
  const html = await writePage(path.join(DIST, draft.name), {
    contents: `${entry(draft)}\nimport { mount } from './viewer'\nmount(config, directions)`,
    title: draft.config.title,
    styles: ['src/base.css', 'src/viewer.css'],
  })
  console.log(`시안: ${html}`)
  return html
}

// 고른 방향과 고른 부품 후보만 담은 페이지를 만든다. 비교 도구와 내부 설명은 들어가지 않는다.
async function buildSite(draft) {
  const problem = siteProblem(draft)
  if (problem) fail(problem)
  const { chosen, directions, site } = draft.config
  const file = draft.files[directions.indexOf(chosen)]
  const { openParts } = await check({ ...draft, files: [file], config: { ...draft.config, directions: [chosen] } })
  if (openParts.length) fail(`아직 고르지 않은 부품이 있습니다: ${openParts.join(', ')}`)
  const out = path.join(DIST, draft.name, 'site')
  // 앞선 실행의 결과를 지운다. 이 폴더에는 이 명령이 만든 파일만 있다.
  rmSync(out, { recursive: true, force: true })
  const html = await writePage(out, {
    contents: siteEntry({ config: draft.config, file }),
    plugins: [chosenParts(PARTS)],
    title: site.title,
    description: site.description,
    styles: ['src/base.css'],
  })
  console.log(`사이트: ${html}`)
}

async function writePage(out, { contents, plugins, title, description, styles }) {
  mkdirSync(out, { recursive: true })
  const result = await bundle(contents, {
    plugins, charset: 'utf8', platform: 'browser', format: 'iife', minify: true, define: { 'process.env.NODE_ENV': '"production"' },
  })
  const script = result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')
  const fontCss = Object.entries(FONTS).map(([weight, file]) => {
    copyFileSync(path.join(ROOT, `Sources/CanonTokens/Resources/Pretendard-${file}.otf`), path.join(out, `Pretendard-${file}.otf`))
    return `@font-face { font-family: Pretendard; font-weight: ${weight}; font-display: swap; src: url("Pretendard-${file}.otf"); }`
  }).join('\n')
  copyFileSync(path.join(ROOT, 'Sources/CanonTokens/Resources/Pretendard-LICENSE.txt'), path.join(out, 'Pretendard-LICENSE.txt'))
  const css = [fontCss, readFileSync(TOKENS, 'utf8'), readFileSync(path.join(ROOT, 'packages/react/styles.css'), 'utf8'), ...styles.map((file) => readFileSync(path.join(APP, file), 'utf8'))].join('\n')
  const html = path.join(out, 'index.html')
  writeFileSync(html, `<!doctype html>
<html lang="ko" data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(title)}</title>${description ? `<meta name="description" content="${escapeHtml(description)}">` : ''}<style>${css}</style></head>
<body><div id="root"></div><script>${script}</script></body></html>
`)
  return html
}

const MAX_HEIGHT = 8000

// 첫 화면을 찍고, 내용이 더 길면 전체 높이로 한 장을 더 찍는다. 높이를 늘리면 Dialog 위치가 달라지므로 첫 화면도 남긴다.
async function capture(url, params, png) {
  mkdirSync(DIST, { recursive: true })
  const profile = path.join(DIST, `.chrome-${process.pid}-${path.basename(png, '.png')}`)
  const common = ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', `--user-data-dir=${profile}`, '--virtual-time-budget=3000']
  const shoot = async (height, file) => {
    const query = new URLSearchParams({ ...params, height })
    const args = [...common, `--window-size=${Math.max(params.width, 500)},${height}`]
    await run(CHROME, [...args, `--screenshot=${file}`, `${url}?${query}`], { timeout: 30000 })
    if (!existsSync(file)) throw new Error('캡처 파일이 만들어지지 않았습니다')
    return { args, address: `${url}?${query}` }
  }
  try {
    const { args, address } = await shoot(params.height, png)
    const { stdout } = await run(CHROME, [...args, '--dump-dom', address], { timeout: 30000, maxBuffer: 1 << 26 })
    const report = stdout.match(/data-report="([^"]*)"/)?.[1].replaceAll('&quot;', '"')
    if (!report) return { error: '시안이 화면 상태를 보고하지 않았습니다' }
    const result = JSON.parse(report)
    if (result.height > params.height) await shoot(Math.min(result.height, MAX_HEIGHT), png.replace(/\.png$/, '-full.png'))
    if (result.height > MAX_HEIGHT) result.error ||= `${MAX_HEIGHT}px 아래는 캡처에 없습니다`
    return result
  } finally {
    rmSync(profile, { recursive: true, force: true })
  }
}

async function shots(draft) {
  if (!existsSync(CHROME)) fail('Chrome을 찾지 못했습니다. CANON_CHROME에 실행 파일 경로를 넣습니다')
  const html = await buildDraft(draft)
  const out = path.join(path.dirname(html), 'shots')
  // 앞선 실행의 캡처를 지운다. 이 폴더에는 이 명령이 만든 파일만 있다.
  rmSync(out, { recursive: true, force: true })
  mkdirSync(out, { recursive: true })
  const jobs = draft.config.directions.flatMap((id) => draft.config.states.flatMap((state) =>
    [[390, 844], [1280, 800]].map(([width, height]) => ({ id, state: state.id, width, height }))))
  const problems = []
  const worker = async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) {
      const params = { shot: job.id, state: job.state, width: job.width, height: job.height }
      const name = `${job.id}-${job.state}-${job.width}`
      const report = await capture(pathToFileURL(html).href, params, path.join(out, `${name}.png`))
        .catch((error) => ({ error: error.message.split('\n')[0] }))
      if (report.error) problems.push(`${name}: ${report.error}`)
      if (report.overflow) problems.push(`${name}: 가로로 ${report.overflow}px 넘칩니다`)
    }
  }
  await Promise.all(Array.from({ length: 3 }, worker))
  console.log(`캡처: ${out}`)
  if (problems.length) fail(problems.join('\n'))
}

function create(name) {
  const target = locate(name)
  const { dir } = target
  if (existsSync(dir)) fail(`${path.relative(process.cwd(), dir)}이 이미 있습니다`)
  if (target.isPart) {
    createPartFolder(target)
    return console.log(dir)
  }
  mkdirSync(dir, { recursive: true })
  writeFileSync(path.join(dir, 'brief.md'), `# ${name}\n\n## 요청\n\n## 사용자가 하려는 일\n\n## 화면에 있어야 하는 것\n\n## 상태\n\n## 정하지 않은 것\n`)
  writeFileSync(path.join(dir, 'draft.json'), `${JSON.stringify({ title: name, states: [{ id: 'default', label: '기본' }], directions: ['a', 'b'] }, null, 2)}\n`)
  for (const id of ['a', 'b']) {
    writeFileSync(path.join(dir, `${id}.tsx`), `import { text, type DirectionMeta, type DirectionProps } from '${OUTSIDE ? `${SELF}/src` : '../../src'}/kit'

export const meta: DirectionMeta = { title: '', idea: '', tradeoff: '' }

export default function Direction({ state }: DirectionProps) {
  return <main style={{ padding: 'var(--spacing-200)' }}><h1 style={text('heading-24')}>{state}</h1></main>
}
`)
  }
  console.log(dir)
}

function createPartFolder({ id, dir }) {
  const name = id.split('-').map((word) => word[0].toUpperCase() + word.slice(1)).join('')
  mkdirSync(dir, { recursive: true })
  const write = (file, source) => writeFileSync(path.join(dir, file), source)
  write('part.json', `${JSON.stringify({ name, title: name, inline: true, states: [{ id: 'default', label: '기본' }], directions: ['a', 'b', 'c'], recommended: 'a', chosen: null }, null, 2)}\n`)
  write('props.ts', `export interface ${name}Props {\n  children: string\n}\n`)
  for (const candidate of ['a', 'b', 'c']) {
    write(`${candidate}.tsx`, `import { text, type DirectionMeta } from '../../src/kit'
import type { ${name}Props } from './props'

export const meta: DirectionMeta = { title: '', idea: '', tradeoff: '' }

export default function ${name}({ children }: ${name}Props) {
  return <span style={text('label-12')}>{children}</span>
}
`)
  }
  write('index.tsx', `import { createPart } from '../../src/kit'
import * as a from './a'
import * as b from './b'
import * as c from './c'
import config from './part.json'
import type { ${name}Props } from './props'

export const ${name} = createPart<${name}Props>('${id}', config, { a, b, c })
`)
  write('sample.tsx', `import type { ComponentType } from 'react'
import { Button } from '@canon/react'
import type { ${name}Props } from './props'

// 후보를 기존 Canon 컴포넌트 옆에 놓아 톤을 비교한다.
export default function Sample({ Part }: { Part: ComponentType<${name}Props>; state: string }) {
  return <main style={{ padding: 'var(--spacing-200)' }}><Part>예시</Part><Button>Button</Button></main>
}
`)
}

// 사용자가 고른 후보나 화면 방향을 기록한다. `none`이면 고르기 전으로 되돌린다.
function choose(target, candidate) {
  const { configFile } = locate(target)
  const { config } = load(target)
  if (candidate !== 'none' && !config.directions.includes(candidate)) fail(`후보는 ${config.directions.join(', ')} 중 하나입니다`)
  config.chosen = candidate === 'none' ? null : candidate
  writeFileSync(configFile, `${JSON.stringify(config, null, 2)}\n`)
  console.log(`${config.name ?? config.title}: ${config.chosen ?? '고르지 않음'}`)
}

const [command, name, candidate] = args
if (command !== 'new' && !existsSync(TOKENS)) fail("먼저 pnpm --filter './packages/*' build를 실행합니다")
if (command === 'context') {
  mkdirSync(DIST, { recursive: true })
  writeFileSync(path.join(DIST, 'context.md'), contextMarkdown(ROOT))
  console.log(path.join(DIST, 'context.md'))
} else if (command === 'new') create(name)
else if (command === 'check') await check(load(name))
else if (command === 'build') await buildDraft(load(name))
else if (command === 'shots') await shots(load(name))
else if (command === 'choose') choose(name, candidate)
else if (command === 'site') await buildSite(load(name))
else fail('사용: draft <context|new|check|build|shots|choose|site> [시안 이름 또는 parts/부품 이름] [후보]')
