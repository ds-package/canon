// 시안을 쓰는 에이전트가 읽을 한 파일을 현재 빌드 결과에서 만든다.
// 저장소에 커밋하지 않는다. prop, JSDoc, 토큰의 정본은 packages/와 docs/다.
import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'

const TOKEN_GROUPS = [
  ['색', /^--semantic-/], ['간격', /^--spacing-/], ['모서리', /^--radius-/], ['테두리 두께', /^--border-width-/],
  ['그림자', /^--shadow-/], ['아이콘 크기', /^--icon-size-/], ['컨트롤 높이', /^--control-height-/],
]

export function contextMarkdown(root) {
  const read = (file) => readFileSync(path.join(root, file), 'utf8')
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
    '## 고르는 기준', ...selection,
    '## 아직 없는 컴포넌트', '아래 부품이 필요하면 `<Gap name="이름">`으로 감쌉니다. 이 목록은 계획을 약속하지 않습니다.', planned.join('\n'),
    '## 동작 계약', behavior.join('\n') || '- 없음',
    '## 토큰', ...TOKEN_GROUPS.map(([label, pattern]) => `- ${label}: ${names.filter((name) => pattern.test(name)).map((name) => `\`${name}\``).join(', ')}`),
    '- 글자: `kit`의 `text(role)`을 씁니다. role 목록은 `src/kit.tsx`의 `TEXT_ROLES`입니다.',
    '## 컴포넌트 API와 제약', '```ts', read('packages/react/dist/index.d.ts').trim(), '```', '',
  ].join('\n\n')
}
