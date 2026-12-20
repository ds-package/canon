// 시안을 쓰는 에이전트가 읽을 한 파일을 현재 빌드 결과에서 만든다.
// 저장소에 커밋하지 않는다. prop, JSDoc, 토큰의 정본은 packages/와 docs/다.
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'

const TOKEN_GROUPS = [
  ['색', /^--semantic-/], ['간격', /^--spacing-/], ['모서리', /^--radius-/], ['테두리 두께', /^--border-width-/],
  ['그림자', /^--shadow-/], ['아이콘 크기', /^--icon-size-/], ['컨트롤 높이', /^--control-height-/],
]

const TONE_PROPERTY = /^(background(-color)?|color|border(-color|-radius|-width)?|box-shadow|outline|outline-offset|padding(-[a-z]+)*|gap|(min-)?height|font-size|transition|animation|opacity)$/

// 기존 컴포넌트가 어떤 토큰을 쓰는지 selector마다 한 줄로 줄인다. 없는 부품의 톤을 맞출 때 근거로 쓴다.
export function toneProfile(css) {
  const flat = css.replace(/\/\*[\s\S]*?\*\//g, '')
  return [...flat.matchAll(/([^{}]+)\{([^{}]*)\}/g)].flatMap(([, selector, body]) => {
    if (!selector.includes('.canon-')) return []
    const rules = body.split(';').map((rule) => rule.trim().replace(/\s+/g, ' ')).filter((rule) => TONE_PROPERTY.test(rule.split(':')[0]))
    return rules.length ? [`- \`${selector.trim().replace(/\s+/g, ' ')}\`: ${rules.join('; ')}`] : []
  })
}

function draftParts(root) {
  const dir = path.join(root, 'apps/drafts/parts')
  if (!existsSync(dir)) return []
  return readdirSync(dir, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort().map((id) => {
    const { name, title, directions, recommended, chosen } = JSON.parse(readFileSync(path.join(dir, id, 'part.json'), 'utf8'))
    const status = chosen ? `사용자가 ${chosen}를 골랐습니다. 그대로 씁니다.` : `후보 ${directions.join(', ')} 중 아직 고르지 않았습니다(추천 ${recommended}).`
    return `- ${name}(${title}): \`import { ${name} } from '../../parts/${id}'\`. ${status}`
  })
}

// 정본 문서의 한 절을 그대로 옮긴다. 절 이름이 바뀌면 조용히 빠지지 않고 멈춘다.
export function section(source, heading) {
  const level = heading.match(/^#+/)[0].length
  const lines = source.split('\n')
  const start = lines.indexOf(heading)
  if (start < 0) throw new Error(`정본에 "${heading}" 절이 없습니다. scripts/context.mjs의 FOUNDATIONS를 고칩니다`)
  const rest = lines.slice(start + 1)
  const end = rest.findIndex((line) => /^#+ /.test(line) && line.match(/^#+/)[0].length <= level)
  return rest.slice(0, end < 0 ? undefined : end).join('\n').trim().replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/^#+ /gm, '#### ')
}

// 화면을 그릴 때 지킬 규칙이 있는 절이다. 값 표와 변경 이력은 싣지 않는다.
const FOUNDATIONS = [
  ['제품 원칙', 'DESIGN.md', ['## Product principles']],
  ['색', 'docs/foundations/color.md', ['### Groups', '### Intensity vocabulary', '### Rules']],
  ['글자', 'docs/foundations/typography.md', ['## 2. Naming and role rules']],
  ['아이콘', 'docs/foundations/icons.md', ['## 4. Rules']],
  ['움직임', 'docs/foundations/motion.md', ['## 1. Measured values', '## 2. Rules', '## 3. Proposed for drafts']],
]

// `@canon/react` 공개 CSS 진입점과 그 파일이 `@import "./…"`로 읽는 파일을 적용 순서대로 이어 붙인다.
export function reactStyles(root, file = 'packages/react/styles.css') {
  return readFileSync(path.join(root, file), 'utf8').split('\n').map((line) => {
    const imported = line.match(/^\s*@import\s+["'](\.{1,2}\/[^"']+)["']\s*;\s*$/)
    return imported ? reactStyles(root, path.posix.join(path.posix.dirname(file), imported[1])) : line
  }).join('\n')
}

export function contextMarkdown(root) {
  const read = (file) => readFileSync(path.join(root, file), 'utf8')
  const rules = FOUNDATIONS.map(([label, file, headings]) => `### ${label}\n\n정본: \`${file}\`\n\n${headings.map((heading) => section(read(file), heading)).join('\n\n')}`)
  const css = read('packages/tokens/dist/css/variables.css')
  const names = [...new Set([...css.matchAll(/^\s*(--[a-z0-9-]+)\s*:/gm)].map((match) => match[1]))]
  const matrix = read('docs/components/README.md')
  const planned = matrix.split('\n').filter((line) => line.startsWith('|') && line.includes('| - | - |'))
    .map((line) => line.split('|').map((cell) => cell.trim())).map((cells) => `- ${cells[1]}: ${cells[4]}`)
  const selection = readdirSync(path.join(root, 'docs/components')).filter((file) => file.endsWith('.md') && file !== 'README.md').sort()
    .map((file) => {
      const source = read(`docs/components/${file}`)
      const title = source.match(/^# (.+)$/m)?.[1]
      const body = source.split(/^## 선택$/m)[1]?.split(/^## /m)[0].trim()
      return body ? `### ${title}\n\n${body.replace(/^### /gm, '#### ')}` : ''
    }).filter(Boolean)
  const behaviorDir = path.join(root, 'docs/maintainers/behavior')
  const behavior = readdirSync(behaviorDir).filter((file) => file.endsWith('.md')).sort()
    .map((file) => `- docs/maintainers/behavior/${file}`)

  return [
    '# Canon 시안 context',
    '생성물입니다. 고치려면 정본을 고치고 `draft context`를 다시 실행합니다.',
    '## 디자인 기준', '아래 절은 정본에서 그대로 옮긴 것입니다. 시안에서는 아이콘을 `@phosphor-icons/react`에서 바로 가져오고, 움직임은 `kit`의 `transition`, `appear`, `step`, `play`, `repeat`으로만 넣습니다.', ...rules,
    '## 고르는 기준', ...selection,
    '## 아직 없는 컴포넌트', '아래 부품이 필요하면 부품 시안을 만듭니다. 이 목록은 계획을 약속하지 않습니다.', planned.join('\n'),
    '## 이미 만든 부품 시안', draftParts(root).join('\n') || '- 없음',
    '## 동작 계약', behavior.join('\n') || '- 없음',
    '## 토큰', ...TOKEN_GROUPS.map(([label, pattern]) => `- ${label}: ${names.filter((name) => pattern.test(name)).map((name) => `\`${name}\``).join(', ')}`),
    '- 글자: `kit`의 `text(role)`을 씁니다. role 목록은 `src/kit.tsx`의 `TEXT_ROLES`입니다.',
    '## 기존 컴포넌트의 톤', '새 부품은 비슷한 역할의 기존 컴포넌트가 쓰는 토큰을 따릅니다.', toneProfile(reactStyles(root)).join('\n'),
    '## 컴포넌트 API와 제약', '```ts', read('packages/react/dist/index.d.ts').trim(), '```', '',
  ].join('\n\n')
}
