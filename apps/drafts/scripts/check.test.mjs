import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { checkDirection, checkSource, tokenNames, typeErrors } from './check.mjs'
import { contextMarkdown, reactStyles, section } from './context.mjs'

const tokens = new Set(['--semantic-text-default', '--spacing-200', '--color-blue-500', '--icon-size-16', '--border-width-default', '--semantic-border-default'])
const check = (body) => checkSource('x.tsx', body, tokens)
const errorsOf = (body) => check(body).errors

test('토큰과 배치 값은 통과한다', () => {
  assert.deepEqual(errorsOf(`const x = <div style={{ color: 'var(--semantic-text-default)', padding: 'var(--spacing-200) 0', margin: '0 auto', maxWidth: 840 }} />`), [])
})

test('임의 색과 치수를 막는다', () => {
  for (const style of [`color: '#fff'`, `background: 'red'`, `boxShadow: '0 1px 2px rgba(0,0,0,.1)'`, `padding: 12`, `margin: -4`, `fontSize: '15px'`, `gap: wide ? 'var(--spacing-200)' : 7`]) {
    assert.equal(errorsOf(`const x = <div style={{ ${style} }} />`).length > 0, true, style)
  }
})

test('없는 토큰과 원시 색 토큰을 막는다', () => {
  assert.match(errorsOf(`const x = { color: 'var(--semantic-text-nope)' }`)[0], /없는 토큰/)
  assert.match(errorsOf(`const x = { color: 'var(--color-blue-500)' }`)[0], /원시 색/)
})

test('손으로 만든 컨트롤은 Gap 안에서만 허용하고 목록에 남긴다', () => {
  assert.match(errorsOf('const x = <button>저장</button>')[0], /<button>/)
  assert.deepEqual(check('const x = <Gap name="Link"><a href="#">자세히</a></Gap>'), { errors: [], gaps: ['Link'], imports: [] })
})

test('다른 패키지와 className을 막는다', () => {
  assert.equal(errorsOf(`import x from 'lodash'`).length, 1)
  assert.equal(errorsOf('const x = <div className="a" />').length, 1)
})

test('아이콘 크기는 토큰이어야 한다', () => {
  assert.equal(errorsOf('const x = <PlusIcon size={16} />').length, 1)
  assert.deepEqual(errorsOf('const x = <PlusIcon size="var(--icon-size-16)" />'), [])
})

test('text(role)의 모든 글자 토큰이 토큰 정본에 있다', () => {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')
  const typography = JSON.parse(readFileSync(path.join(root, 'packages/tokens/tokens/typography.json'), 'utf8'))
  const roles = readFileSync(path.join(root, 'apps/drafts/src/kit.tsx'), 'utf8').match(/TEXT_ROLES = \[([\s\S]*?)\]/)[1].match(/[a-z]+-[a-z0-9-]+/g)
  const exists = (parts, node) => !parts.length || (node !== null && typeof node === 'object'
    && parts.some((_, index) => exists(parts.slice(index + 1), node[parts.slice(0, index + 1).join('-')])))
  for (const role of roles) assert.equal(exists(role.split('-'), typography.typography), true, role)
})

test('가져온 파일의 위반과 Gap도 방향의 결과에 넣는다', () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'canon-drafts-'))
  try {
    writeFileSync(path.join(dir, 'a.tsx'), `import { Row } from './shared'\nconst x = <Row />`)
    writeFileSync(path.join(dir, 'shared.tsx'), `export const Row = () => <Gap name="Badge"><span style={{ padding: 3 }} /></Gap>`)
    const result = checkDirection(path.join(dir, 'a.tsx'), tokens, {})
    assert.deepEqual(result.gaps, ['Badge'])
    assert.equal(result.errors.length, 1)
  } finally {
    rmSync(dir, { recursive: true })
  }
})

test('다시 내보내기와 동적 import로 검사를 피할 수 없다', () => {
  assert.equal(errorsOf(`export { Button } from 'react-aria-components'`).length, 1)
  assert.equal(errorsOf(`const x = import('lodash')`).length, 1)
  assert.deepEqual(check(`export * from './raw'`).imports, ['./raw'])
})

test('덜 쓰는 style과 맞지 않는 토큰도 막는다', () => {
  for (const style of [`font: '700 13px Arial'`, `textShadow: '0 0 4px red'`, `filter: 'drop-shadow(0 0 2px #f00)'`, `WebkitTextFillColor: 'red'`, `'--x': '#fff'`, `outlineWidth: 3`, `color: 'var(--spacing-200)'`, `padding: 'var(--semantic-text-default)'`, `padding: 'calc(var(--spacing-200) + 3px)'`]) {
    assert.equal(errorsOf(`const x = <div style={{ ${style} }} />`).length, 1, style)
  }
  assert.equal(errorsOf('const x = <PlusIcon size="16px" />').length, 1)
  assert.equal(errorsOf('const x = <span role="button" />').length, 1)
  assert.equal(errorsOf('const x = <div onClick={f} />').length, 1)
  assert.equal(errorsOf(`const box = { padding: 13 }; const x = <div style={box} />`).length, 1)
})

test('조건, 제품 데이터, 토큰만 쓴 식은 통과한다', () => {
  for (const source of [
    `const x = <div style={{ color: role === 'admin' && 'var(--semantic-text-default)' }} />`,
    `const products = [{ color: '빨강', gap: 3 }]`,
    `const x = <Product color="red" />`,
    `const x = <div style={{ margin: 'calc(var(--spacing-200) * -1)', padding: 'calc(var(--spacing-200) + env(safe-area-inset-bottom))' }} />`,
    `const x = <div style={{ boxShadow: 'inset 0 var(--border-width-default) var(--semantic-border-default)' }} />`,
  ]) assert.deepEqual(errorsOf(source), [], source)
})

test('부품 후보는 컨트롤을 만들 수 있지만 값은 토큰이어야 한다', () => {
  const part = (source) => checkSource('x.tsx', source, tokens, true).errors
  assert.deepEqual(part(`import { Button } from 'react-aria-components'; const x = <button onClick={f} />`), [])
  assert.equal(part('const x = <button style={{ padding: 3 }} />').length, 1)
  assert.equal(errorsOf(`import { Button } from 'react-aria-components'`).length, 1)
})

test('화면이 쓰는 부품 이름을 part.json에서 읽는다', () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'canon-drafts-'))
  try {
    const partsDir = path.join(dir, 'parts')
    mkdirSync(path.join(partsDir, 'badge'), { recursive: true })
    writeFileSync(path.join(dir, 'a.tsx'), `import { Badge } from './parts/badge'`)
    writeFileSync(path.join(partsDir, 'badge/part.json'), '{ "name": "Badge" }')
    writeFileSync(path.join(partsDir, 'badge/index.tsx'), `import config from './part.json'`)
    assert.deepEqual(checkDirection(path.join(dir, 'a.tsx'), tokens, { partsDir }), { errors: [], gaps: ['Badge'] })
    writeFileSync(path.join(partsDir, 'badge/b.tsx'), '')
    writeFileSync(path.join(dir, 'a.tsx'), `import Badge from './parts/badge/b'`)
    assert.match(checkDirection(path.join(dir, 'a.tsx'), tokens, { partsDir }).errors[0], /parts\/badge에서 가져옵니다/)
  } finally {
    rmSync(dir, { recursive: true })
  }
})

test('움직임의 길이와 곡선을 직접 적지 못한다', () => {
  assert.equal(check(`const a = <div style={{ transition: 'opacity .2s' }} />`).errors.length, 1)
  assert.equal(check(`const a = <div style={{ animationDuration: '300ms' }} />`).errors.length, 1)
  assert.equal(check(`element.animate([{ opacity: 0 }], 300)`).errors.length, 1)
  assert.deepEqual(check(`const a = <div style={{ transition: transition('opacity') }} />`).errors, [])
  assert.deepEqual(check(`const a = <div style={{ transition: 'none' }} />`).errors, [])
})

test('context에 디자인 기준이 실리고, 정본의 절이 없어지면 멈춘다', () => {
  const root = path.resolve(import.meta.dirname, '../../..')
  const context = contextMarkdown(root)
  for (const rule of ['hover와 pressed는 overlay를 얹어서 만든다', '굵기는 역할에 고정한다', 'weight는 컴포넌트가 정하고', '화면 위에 나타나는 표면의 등장', '좋은 기본 디자인']) assert.ok(context.includes(rule), rule)
  assert.throws(() => section('# A\n\n## B', '## C'), /절이 없습니다/)
})

test('React CSS는 styles.css가 import하는 컴포넌트 파일까지 이어 붙인다', () => {
  const root = path.resolve(import.meta.dirname, '../../..')
  const css = reactStyles(root)
  assert.doesNotMatch(css, /@import/)
  assert.match(css, /\.canon-button\b/)
  assert.match(css, /\.canon-text-area-input\b/)
})

test('바깥 폴더의 시안도 @canon/drafts로 가져온 kit과 부품에 같은 규칙이 걸린다', () => {
  // 부품은 @canon/react로 옮기면 parts/에서 빠진다. 저장소의 부품에 기대지 않고 앱 폴더를 본뜬 fixture를 쓴다.
  const app = mkdtempSync(path.join(os.tmpdir(), 'drafts-app-'))
  const scope = { kitFile: path.join(app, 'src/kit.tsx'), partsDir: path.join(app, 'parts') }
  const dir = mkdtempSync(path.join(os.tmpdir(), 'outside-drafts-'))
  try {
    mkdirSync(path.join(app, 'src'))
    mkdirSync(path.join(app, 'parts/badge'), { recursive: true })
    writeFileSync(scope.kitFile, '')
    writeFileSync(path.join(app, 'parts/badge/part.json'), JSON.stringify({ name: 'Badge' }))
    writeFileSync(path.join(app, 'parts/badge/a.tsx'), `export default () => <span>후보</span>`)
    writeFileSync(path.join(app, 'parts/badge/index.tsx'), `import * as a from './a'\nimport config from './part.json'\nexport const Badge = a.default`)
    writeFileSync(path.join(dir, 'a.tsx'), `import { text } from '@canon/drafts/src/kit'\nimport { Badge } from '@canon/drafts/parts/badge'\nconst x = <div style={{ ...text('body-16'), padding: 3 }}><Badge>새 글</Badge></div>`)
    const all = tokenNames(path.resolve(import.meta.dirname, '../../../packages/tokens/dist/css/variables.css'))
    const result = checkDirection(path.join(dir, 'a.tsx'), all, scope)
    assert.deepEqual(result.gaps, ['Badge'])
    assert.equal(result.errors.length, 1)
    assert.match(result.errors[0], /padding/)
    writeFileSync(path.join(dir, 'a.tsx'), `import Badge from '@canon/drafts/parts/badge/a'`)
    assert.match(checkDirection(path.join(dir, 'a.tsx'), all, scope).errors[0], /parts\/badge에서 가져옵니다/)
    writeFileSync(path.join(dir, 'a.tsx'), `import { nope } from '@canon/drafts/src/nope'`)
    assert.match(checkDirection(path.join(dir, 'a.tsx'), all, scope).errors[0], /찾지 못했습니다/)
  } finally {
    rmSync(dir, { recursive: true })
    rmSync(app, { recursive: true })
  }
})

test('바깥 폴더의 시안도 Canon 타입으로 검사한다', () => {
  const app = path.resolve(import.meta.dirname, '..')
  const dir = mkdtempSync(path.join(os.tmpdir(), 'outside-drafts-'))
  try {
    const file = path.join(dir, 'a.tsx')
    writeFileSync(file, `import { Button } from '@canon/react'\nimport { text } from '@canon/drafts/src/kit'\nexport default () => <Button variant="primary"><span style={text('body-16')}>저장</span></Button>`)
    assert.deepEqual(typeErrors([file], path.join(app, 'tsconfig.json')), [])
    writeFileSync(file, `import { Button } from '@canon/react'\nexport default () => <Button variant="loud">저장</Button>`)
    assert.equal(typeErrors([file], path.join(app, 'tsconfig.json')).length, 1)
  } finally {
    rmSync(dir, { recursive: true })
  }
})
