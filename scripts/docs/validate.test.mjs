import assert from 'node:assert/strict'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import test from 'node:test'

import { validateDocs } from './validate.mjs'

const REQUIRED_DESIGN = [
  '컬러 토큰의 이름을 정한다 [Color](./docs/foundations/color.md)',
  'Figma 변수, 스타일, 컴포넌트를 안전하게 변경한다 [Workflow](./docs/maintainers/figma-workflow.md)',
  'React props, runtime 상태, Figma property의 책임과 이름을 정한다 [Properties](./docs/foundations/properties.md)',
  'interaction foundation을 확인한다 [Interaction](./docs/decisions/interaction-foundation.md)',
  'docs web, search, playground의 구조를 정한다 [Docs platform](./docs/decisions/docs-platform.md)',
  '제품 상황에 맞는 컴포넌트를 고른다 [Selection](./docs/guides/README.md)',
  '문서화되지 않은 질문은 추정하지 않고 미확인으로 남긴다.',
].join('\n')

const CONTRACT = [
  '## Shared contract\n',
  '| 이름 | 뜻과 값 | 사용하지 않는 조건 |',
  '| --- | --- | --- |',
  '| `label` | `ghostProp` 타입, 기본 `md` | `isOpen`을 만들지 않는다. |\n',
  '| 상태 | Controlled |',
  '| --- | --- |',
  '| 선택 여부 | `checked` |\n',
  '| 후보 | 결정 조건 |',
  '| --- | --- |',
  '| `status` | 구현될 때 정한다. |\n',
  '| 표시 이름 | 이름 |',
  '| --- | --- |',
  '| `wide` \\| `x` | `extra` |\n',
  '`onClick`은 노출하지 않는다.\n',
  '## Platform translations\n',
  '### React\n',
  '| 이름 | 지원 범위 |',
  '| --- | --- |',
  '| `value` | Field, `isOpen` 아님 |\n',
  '#### 초기값\n',
  '| 이름 | 짝 |',
  '| --- | --- |',
  '| `hint`, `note` | `value` |\n',
  '### iOS와 Android\n',
  '| 이름 | Compose |',
  '| --- | --- |',
  '| `onClick` | action |\n\n',
].join('\n')

const FIELD_JSDOC = '/**\n * 필드다.\n *\n * <!-- canon:selection source=docs/components/field.md -->\n * ### 언제 쓰나\n * - 값을 입력할 때 쓴다.\n *\n * ### 쓰지 않는 경우\n * - 목록에서 고르면 Select를 쓴다.\n * <!-- /canon:selection -->\n */\n'

async function fixture(t) {
  const root = await mkdtemp(path.join(tmpdir(), 'canon-docs-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  await mkdir(path.join(root, 'docs/decisions'), { recursive: true })
  await mkdir(path.join(root, 'docs/guides'), { recursive: true })
  await mkdir(path.join(root, 'docs/foundations'), { recursive: true })
  await mkdir(path.join(root, 'docs/components'), { recursive: true })
  await mkdir(path.join(root, 'docs/maintainers'), { recursive: true })
  await writeFile(path.join(root, 'docs/foundations/color.md'), '# Color\n')
  await writeFile(path.join(root, 'docs/maintainers/figma-workflow.md'), '# Workflow\n')
  await writeFile(path.join(root, 'docs/components/README.md'), '# Components\n')
  await writeFile(path.join(root, 'docs/foundations/properties.md'), '# Properties\n')
  await writeFile(path.join(root, 'docs/guides/README.md'), '# Guides\n')
  await writeFile(
    path.join(root, 'docs/decisions/interaction-foundation.md'),
    '---\nid: interaction-foundation\nstatus: adopted\nverified: 2026-11-01\n---\n# Interaction\n',
  )
  await writeFile(
    path.join(root, 'docs/decisions/docs-platform.md'),
    '---\nid: docs-platform\nstatus: adopted\nverified: 2026-11-01\n---\n# Docs platform\n',
  )
  return root
}

test('accepts reachable routes and adopted decision metadata', async (t) => {
  const root = await fixture(t)
  await writeFile(path.join(root, 'DESIGN.md'), `${REQUIRED_DESIGN}\n[Docs](./docs/README.md)`)
  await writeFile(path.join(root, 'docs/README.md'), '[Design route](../DESIGN.md)')
  await writeFile(
    path.join(root, 'docs/decisions/interaction.md'),
    '---\nid: other-interaction\nstatus: adopted\nverified: 2026-11-01\n---\n# Interaction foundation\n',
  )

  assert.deepEqual(await validateDocs(root), [])
})

test('requires runtime status docs to acknowledge the public React package', async (t) => {
  const root = await fixture(t)
  await writeFile(path.join(root, 'DESIGN.md'), REQUIRED_DESIGN)
  await writeFile(path.join(root, 'docs/README.md'), '# Docs\n현재 runtime 컴포넌트 패키지는 없다.\n')
  await writeFile(path.join(root, 'docs/guides/README.md'), '# Guides\n현재 선택 가이드는 없다.\n')
  await mkdir(path.join(root, 'packages/react'), { recursive: true })
  await writeFile(path.join(root, 'packages/react/package.json'), '{"name":"@canon/react"}\n')

  assert.deepEqual(await validateDocs(root), [
    'docs/README.md: missing @canon/react runtime status',
    'docs/guides/README.md: missing @canon/react runtime status',
    'docs/guides/README.md: missing Button runtime status',
    'docs/guides/README.md: missing IconButton runtime status',
    'docs/guides/README.md: missing Checkbox runtime status',
    'docs/guides/README.md: missing Dialog runtime status',
    'docs/guides/README.md: missing Menu runtime status',
    'docs/guides/README.md: missing NumberField runtime status',
    'docs/guides/README.md: missing Popover runtime status',
    'docs/guides/README.md: missing RadioGroup runtime status',
    'docs/guides/README.md: missing Select runtime status',
    'docs/guides/README.md: missing Switch runtime status',
    'docs/guides/README.md: missing TextField runtime status',
    'docs/guides/README.md: missing TextArea runtime status',
    'docs/guides/README.md: missing Tooltip runtime status',
    'docs/decisions/interaction-foundation.md: missing @canon/react runtime status',
    'docs/decisions/interaction-foundation.md: missing Button runtime status',
    'docs/decisions/interaction-foundation.md: missing IconButton runtime status',
    'docs/decisions/interaction-foundation.md: missing Checkbox runtime status',
    'docs/decisions/interaction-foundation.md: missing Dialog runtime status',
    'docs/decisions/interaction-foundation.md: missing Menu runtime status',
    'docs/decisions/interaction-foundation.md: missing NumberField runtime status',
    'docs/decisions/interaction-foundation.md: missing Popover runtime status',
    'docs/decisions/interaction-foundation.md: missing RadioGroup runtime status',
    'docs/decisions/interaction-foundation.md: missing Select runtime status',
    'docs/decisions/interaction-foundation.md: missing Switch runtime status',
    'docs/decisions/interaction-foundation.md: missing TextField runtime status',
    'docs/decisions/interaction-foundation.md: missing TextArea runtime status',
    'docs/decisions/interaction-foundation.md: missing Tooltip runtime status',
  ])
})

test('reports broken routes, missing metadata, and duplicate decision ids', async (t) => {
  const root = await fixture(t)
  await writeFile(path.join(root, 'DESIGN.md'), `${REQUIRED_DESIGN}\n[Missing](./docs/missing.md)`)
  await writeFile(path.join(root, 'docs/README.md'), '[External](https://example.com)')
  await writeFile(
    path.join(root, 'docs/decisions/first.md'),
    '---\nid: shared-id\nstatus: adopted\n---\nSensitive document body must not appear in errors.\n',
  )
  await writeFile(
    path.join(root, 'docs/decisions/second.md'),
    '---\nid: shared-id\nstatus: unknown\nverified: 2026-11-01\n---\n# Second\n',
  )

  const errors = await validateDocs(root)
  assert.deepEqual(errors, [
    'DESIGN.md: missing local link ./docs/missing.md',
    'docs/decisions/first.md: missing frontmatter field verified',
    'docs/decisions/second.md: unsupported status unknown',
    'docs/decisions/second.md: duplicate decision id shared-id (first: docs/decisions/first.md)',
  ])
  assert.doesNotMatch(errors.join('\n'), /Sensitive document body/)
})

test('rejects local links outside the repository even when targets exist', async (t) => {
  const root = await fixture(t)
  const outside = path.join(path.dirname(root), `${path.basename(root)}-outside.md`)
  t.after(() => rm(outside, { force: true }))
  await writeFile(outside, '# Outside\n')
  await writeFile(
    path.join(root, 'DESIGN.md'),
    `${REQUIRED_DESIGN}\n[Parent](../${path.basename(outside)})\n[Absolute](<${outside}>)`,
  )
  await writeFile(path.join(root, 'docs/README.md'), '# Docs\n')

  // 임시 디렉터리 경로는 OS에 따라 로컬 절대 경로 검사에도 걸린다. 이 테스트는 route 링크 오류만 본다.
  const errors = (await validateDocs(root)).filter((error) => !error.includes('local absolute path'))
  assert.deepEqual(errors, [
    `DESIGN.md: local link escapes repository ../${path.basename(outside)}`,
    `DESIGN.md: local link escapes repository ${outside}`,
  ])
})

test('rejects invalid decision dates', async (t) => {
  const root = await fixture(t)
  await writeFile(path.join(root, 'DESIGN.md'), REQUIRED_DESIGN)
  await writeFile(path.join(root, 'docs/README.md'), '# Docs\n')
  await writeFile(
    path.join(root, 'docs/decisions/interaction.md'),
    '---\nid: invalid-date\nstatus: adopted\nverified: 2026/11/01\n---\n# Interaction\n',
  )

  assert.deepEqual(await validateDocs(root), [
    'docs/decisions/interaction.md: verified must match YYYY-MM-DD',
  ])
})

test('reports missing route documents and decisions directory', async (t) => {
  const root = await mkdtemp(path.join(tmpdir(), 'canon-docs-missing-'))
  t.after(() => rm(root, { recursive: true, force: true }))

  assert.deepEqual(await validateDocs(root), [
    'DESIGN.md: missing route document',
    'docs/README.md: missing route document',
    'docs/decisions: missing directory',
  ])
})

test('requires the six Canon design routing seams', async (t) => {
  const root = await fixture(t)
  await writeFile(path.join(root, 'DESIGN.md'), '# Design\n')
  await writeFile(path.join(root, 'docs/README.md'), '# Docs\n')

  assert.deepEqual(await validateDocs(root), [
    'DESIGN.md: missing token naming route ./docs/foundations/color.md',
    'DESIGN.md: missing Figma migration route ./docs/maintainers/figma-workflow.md',
    'DESIGN.md: missing component property model route ./docs/foundations/properties.md',
    'DESIGN.md: missing interaction decision route ./docs/decisions/interaction-foundation.md',
    'DESIGN.md: missing docs platform decision route ./docs/decisions/docs-platform.md',
    'DESIGN.md: missing component selection route ./docs/guides/README.md',
    'DESIGN.md: missing unconfirmed-question fallback',
  ])
})

test('requires each design question and target on the same line', async (t) => {
  const root = await fixture(t)
  await writeFile(
    path.join(root, 'DESIGN.md'),
    [
      '| 컬러 토큰의 이름, 값, 계층, 바인딩을 정한다 | [Workflow](./docs/maintainers/figma-workflow.md) |',
      '| Figma 변수, 스타일, 컴포넌트를 안전하게 변경한다 | [Color](./docs/foundations/color.md) |',
      '| React props, runtime 상태, Figma property의 책임과 이름을 정한다 | [Properties](./docs/foundations/properties.md) |',
      '| interaction foundation을 확인한다 | [Interaction](./docs/decisions/interaction-foundation.md) |',
      '| docs web, search, playground의 구조를 정한다 | [Docs platform](./docs/decisions/docs-platform.md) |',
      '| 제품 상황에 맞는 컴포넌트를 고른다 | [Selection](./docs/guides/README.md) |',
      '문서화되지 않은 질문은 추정하지 않고 미확인으로 남긴다.',
    ].join('\n'),
  )
  await writeFile(path.join(root, 'docs/README.md'), '# Docs\n')

  assert.deepEqual(await validateDocs(root), [
    'DESIGN.md: missing token naming route ./docs/foundations/color.md',
    'DESIGN.md: missing Figma migration route ./docs/maintainers/figma-workflow.md',
  ])
})

test('rejects authored prose inside the docs app and ignores generated directories', async (t) => {
  const root = await fixture(t)
  await writeFile(path.join(root, 'DESIGN.md'), REQUIRED_DESIGN)
  await writeFile(path.join(root, 'docs/README.md'), '# Docs\n')
  await mkdir(path.join(root, 'apps/docs/content'), { recursive: true })
  await mkdir(path.join(root, 'apps/docs/node_modules/package'), { recursive: true })
  await mkdir(path.join(root, 'apps/docs/.next'), { recursive: true })
  await mkdir(path.join(root, 'apps/docs/out'), { recursive: true })
  await writeFile(path.join(root, 'apps/docs/content/overview.md'), '# Overview\n')
  await writeFile(path.join(root, 'apps/docs/content/dialog.mdx'), '# Dialog\n')
  await writeFile(path.join(root, 'apps/docs/node_modules/package/README.md'), '# Package\n')
  await writeFile(path.join(root, 'apps/docs/.next/generated.md'), '# Generated\n')
  await writeFile(path.join(root, 'apps/docs/out/exported.mdx'), '# Exported\n')

  assert.deepEqual(await validateDocs(root), [
    'apps/docs/content/dialog.mdx: authored docs prose must live outside apps/docs',
    'apps/docs/content/overview.md: authored docs prose must live outside apps/docs',
  ])
})

test('keeps documented property coverage aligned with public TypeScript props', async (t) => {
  const root = await fixture(t)
  await writeFile(path.join(root, 'DESIGN.md'), REQUIRED_DESIGN)
  await writeFile(path.join(root, 'docs/README.md'), '# Docs\n')
  await mkdir(path.join(root, 'packages/react/src'), { recursive: true })
  await writeFile(path.join(root, 'packages/react/src/index.ts'), "export { Field } from './Field'\nexport type { FieldProps } from './Field'\n")
  await writeFile(
    path.join(root, 'packages/react/src/Field.tsx'),
    'export interface FieldProps { label: string; value?: string }\n' + FIELD_JSDOC + 'export function Field(_props: FieldProps) { return null }\n',
  )
  await writeFile(path.join(root, 'docs/foundations/properties.md'), CONTRACT)
  await writeFile(
    path.join(root, 'docs/components/README.md'),
    `## Implementation coverage matrix\n\n| Component | Public type | Public props |\n| --- | --- | --- |\n| [Field](./field.md) | \`FieldProps\` | \`label\`, \`state\` |\n| Link | - | - |\n`,
  )

  assert.deepEqual(await validateDocs(root), [
    'docs/components/README.md: FieldProps property coverage mismatch (missing: value; undocumented: state)',
  ])
})

test('requires every public component export in the coverage matrix', async (t) => {
  const root = await fixture(t)
  await writeFile(path.join(root, 'DESIGN.md'), REQUIRED_DESIGN)
  await writeFile(path.join(root, 'docs/README.md'), '# Docs\n')
  await mkdir(path.join(root, 'packages/react/src'), { recursive: true })
  await writeFile(path.join(root, 'packages/react/src/index.ts'), "export { Field } from './Field'\nexport type { FieldProps } from './Field'\nexport function useField() {}\n")
  await writeFile(
    path.join(root, 'packages/react/src/Field.tsx'),
    'export interface FieldProps { label: string }\n' + FIELD_JSDOC + 'export function Field(_props: FieldProps) { return null }\n',
  )
  await writeFile(path.join(root, 'docs/foundations/properties.md'), CONTRACT)
  await writeFile(
    path.join(root, 'docs/components/README.md'),
    `## Implementation coverage matrix\n\n| Component | Public type | Public props |\n| --- | --- | --- |\n| Other | \`FieldProps\` | \`label\` |\n`,
  )

  assert.deepEqual(await validateDocs(root), [
    'docs/components/README.md: missing public component Field coverage',
    'docs/components/README.md: Other is not a public @canon/react component export',
  ])
})

test('accepts props only from the 이름 column of common contract and React translation tables', async (t) => {
  const root = await fixture(t)
  await writeFile(path.join(root, 'DESIGN.md'), REQUIRED_DESIGN)
  await writeFile(path.join(root, 'docs/README.md'), '# Docs\n')
  await mkdir(path.join(root, 'packages/react/src'), { recursive: true })
  await writeFile(path.join(root, 'packages/react/src/index.ts'), "export { Field } from './Field'\nexport type { FieldProps } from './Field'\n")
  await writeFile(
    path.join(root, 'packages/react/src/Field.tsx'),
    'export interface FieldProps { label: string; checked?: boolean; ghostProp?: string; isOpen?: boolean; md?: boolean; onClick?: () => void; status?: string; hint?: string; note?: string; wide?: string; extra?: string }\n' + FIELD_JSDOC + 'export function Field(_props: FieldProps) { return null }\n',
  )
  const matrix = '## Implementation coverage matrix\n\n| Component | Public type | Public props |\n| --- | --- | --- |\n| [Field](./field.md) | `FieldProps` | `label`, `checked`, `ghostProp`, `isOpen`, `md`, `onClick`, `status`, `hint`, `note`, `wide`, `extra` |\n'

  const rejected = [
    'docs/foundations/properties.md: FieldProps.checked has no Shared contract or React translation entry',
    'docs/foundations/properties.md: FieldProps.ghostProp has no Shared contract or React translation entry',
    'docs/foundations/properties.md: FieldProps.isOpen has no Shared contract or React translation entry',
    'docs/foundations/properties.md: FieldProps.md has no Shared contract or React translation entry',
    'docs/foundations/properties.md: FieldProps.onClick has no Shared contract or React translation entry',
    'docs/foundations/properties.md: FieldProps.status has no Shared contract or React translation entry',
    'docs/foundations/properties.md: FieldProps.wide has no Shared contract or React translation entry',
  ]
  await writeFile(path.join(root, 'docs/components/README.md'), matrix)
  await writeFile(path.join(root, 'docs/foundations/properties.md'), CONTRACT)
  assert.deepEqual(await validateDocs(root), rejected)

  await writeFile(path.join(root, 'docs/foundations/properties.md'), CONTRACT.replace(/\n/g, '\r\n'))
  assert.deepEqual(await validateDocs(root), rejected)

  for (const source of ['', CONTRACT.replace('### React\n', '### React 번역\n')]) {
    await writeFile(path.join(root, 'docs/foundations/properties.md'), source)
    assert.deepEqual(await validateDocs(root), [
      'docs/foundations/properties.md: missing Shared contract or Platform translations React section',
    ])
  }

  await writeFile(
    path.join(root, 'docs/foundations/properties.md'),
    `## Shared contract\n\n| 상태 | 값 |\n| --- | --- |\n| 선택 여부 | \`label\` |\n\n## Platform translations\n\n### React\n\n`,
  )
  assert.deepEqual(await validateDocs(root), [
    'docs/foundations/properties.md: Shared contract and React translation tables name no props in an 이름 column',
  ])
})

async function componentFixture(t, components, documented = []) {
  const root = await fixture(t)
  await writeFile(path.join(root, 'DESIGN.md'), REQUIRED_DESIGN)
  await writeFile(path.join(root, 'docs/README.md'), '# Docs\n')
  await mkdir(path.join(root, 'packages/react/src'), { recursive: true })
  const names = Object.keys(components)
  await writeFile(path.join(root, 'packages/react/src/index.ts'), `export { ${names.join(', ')} } from './Field'\n`)
  await writeFile(
    path.join(root, 'packages/react/src/Field.tsx'),
    Object.entries(components).map(([name, doc]) => `${doc}export function ${name}() { return null }\n`).join(''),
  )
  for (const doc of documented) await writeFile(path.join(root, `docs/components/${doc}.md`), `# ${doc}\n`)
  const rows = names.map((name) => `| ${name} | 내부 타입 | \`children\` |`).join('\n')
  await writeFile(
    path.join(root, 'docs/components/README.md'),
    `## Implementation coverage matrix\n\n| Component | Public type | Public props |\n| --- | --- | --- |\n${rows}\n`,
  )
  await writeFile(path.join(root, 'docs/foundations/properties.md'), CONTRACT)
  return root
}

test('requires the selection region only for components that have a doc', async (t) => {
  const root = await componentFixture(
    t,
    { Field: FIELD_JSDOC, SelectItem: '/**\n * 선택지 하나다.\n */\n' },
    ['field'],
  )

  assert.deepEqual(await validateDocs(root), [])
})

test('requires the selection region in the JSDoc of documented public components', async (t) => {
  const root = await componentFixture(
    t,
    {
      Field: '/**\n * 필드다.\n *\n * ### 언제 쓰나\n * - 값을 입력할 때 쓴다.\n */\n',
      IconField: '/**\n * 필드다.\n *\n * <!-- canon:selection source=docs/components/icon-field.md -->\n * ### 언제 쓰나\n * - 값을 입력할 때 쓴다.\n */\n',
      Other: '',
      SelectItem: '',
    },
    ['field', 'icon-field'],
  )

  const missing = (doc) => `JSDoc is missing the <!-- canon:selection source=docs/components/${doc}.md --> selection region`
  assert.deepEqual(await validateDocs(root), [
    `packages/react/src/index.ts: public component Field ${missing('field')}`,
    `packages/react/src/index.ts: public component IconField ${missing('icon-field')}`,
    'packages/react/src/index.ts: public component Other has no JSDoc',
    'packages/react/src/index.ts: public component SelectItem has no JSDoc',
  ])
})

const BUTTON_SOURCE = "export interface ButtonProps { label: string; variant?: 'solid' | 'ghost'; size?: 'sm' | 'md'; disabled?: boolean }\n" +
  FIELD_JSDOC +
  "export function Button({ variant = 'solid', size = 'md', disabled = false }: ButtonProps) { return null }\n"

const BUTTON_CONTRACT = CONTRACT.replace('| `label` |', '| `label`, `variant`, `size`, `disabled` |')

// Button 하나를 공개하는 fixture다. CSS_DATA_CLASSES가 `canon-button`을 ButtonProps에 잇는다. `files`는 기본 파일을 덮어쓸 수 있다.
async function buttonFixture(t, { files = {}, source = BUTTON_SOURCE } = {}) {
  const root = await fixture(t)
  await writeFile(path.join(root, 'DESIGN.md'), REQUIRED_DESIGN)
  await writeFile(path.join(root, 'docs/README.md'), '# Docs\n')
  await mkdir(path.join(root, 'packages/react/src'), { recursive: true })
  await writeFile(path.join(root, 'packages/react/src/index.ts'), "export { Button } from './Button'\nexport type { ButtonProps } from './Button'\n")
  await writeFile(path.join(root, 'packages/react/src/Button.tsx'), source)
  await writeFile(path.join(root, 'docs/foundations/properties.md'), BUTTON_CONTRACT)
  await writeFile(
    path.join(root, 'docs/components/README.md'),
    `## Implementation coverage matrix\n\n| Component | Public type | Public props |\n| --- | --- | --- |\n| [Button](./button.md) | \`ButtonProps\` | \`label\`, \`variant\`, \`size\`, \`disabled\` |\n`,
  )
  for (const [file, content] of Object.entries(files)) {
    await mkdir(path.dirname(path.join(root, file)), { recursive: true })
    await writeFile(path.join(root, file), content)
  }
  return root
}

test('accepts CSS data selectors that match the props unions, letting defaults rely on base styles', async (t) => {
  const root = await buttonFixture(t, {
    files: {
      'packages/react/styles.css': [
        '.canon-button[data-variant="ghost"][data-hovered] {}',
        '.canon-button[data-size="sm"] {}',
        '/* .canon-button[data-size="xl"] {} */',
        '.canon-checkbox-button[data-selected] .canon-checkbox-control {}',
      ].join('\n'),
    },
  })
  assert.deepEqual(await validateDocs(root), [])
})

test('reads CSS data selectors from the files styles.css imports', async (t) => {
  const root = await buttonFixture(t, {
    files: {
      'packages/react/styles.css': '@import "./src/components/button/button.css";\n',
      'packages/react/src/components/button/button.css': [
        '.canon-button[data-variant="ghost"] {}',
        '.canon-button[data-size="sm"] {}',
      ].join('\n'),
    },
  })
  assert.deepEqual(await validateDocs(root), [])
})

test('does not read a home or Users folder inside a relative path as a local path', async (t) => {
  const root = await buttonFixture(t, {
    files: { 'docs/guides/README.md': '시작 가이드. @canon/react 예시는 `../components/home/sections/Hero.jsx`와 `apps/Users/list/page.jsx`에 둔다.\n' },
  })
  assert.deepEqual((await validateDocs(root)).filter((error) => error.includes('local')), [])
})

test('rejects CSS data values outside the props unions and union values without rules', async (t) => {
  const root = await buttonFixture(t, {
    files: {
      'packages/react/styles.css': [
        '.canon-button[data-variant="primary"] {}',
        '.canon-unlisted[data-size="sm"] {}',
      ].join('\n'),
    },
  })
  assert.deepEqual(await validateDocs(root), [
    'packages/react/styles.css: .canon-button[data-variant="primary"] is not a ButtonProps or IconButtonProps or ToggleButtonProps variant value',
    'packages/react/styles.css: .canon-unlisted[data-size] has no props type in CSS_DATA_CLASSES',
    'packages/react/styles.css: ButtonProps.variant value \'ghost\' has no [data-variant="ghost"] rule and is not the default',
    'packages/react/styles.css: ButtonProps.size value \'sm\' has no [data-size="sm"] rule and is not the default',
  ])
})

const playground = (options, initialVariant, extraProps = '') => [
  options ? `export const buttonPlaygroundOptions = { button: { variant: ${JSON.stringify(options)} } }` : '',
  `export const initialButtonPlaygroundState = { component: 'button', variant: '${initialVariant}', size: 'md' }`,
  `export function getButtonPlaygroundModel(state) { return { component: 'Button', componentProps: { variant: state.variant, size: state.size${extraProps} } } }`,
].join('\n')

test('accepts playground options and defaults that match the props unions and component defaults', async (t) => {
  const root = await buttonFixture(t, {
    files: {
      'apps/docs/lib/button-playground.mjs': playground(['ghost', 'solid'], 'solid'),
      'apps/docs/lib/plain-playground.mjs': playground(null, 'ghost', ', disabled: true'),
      // GROUPED_PLAYGROUNDS에 있는 묶음 playground는 쌍이 없어도 검사하지 않는다.
      'apps/docs/lib/feedback-playground.mjs': 'export const feedbackExamples = { badge: {} }',
    },
  })
  assert.deepEqual(await validateDocs(root), [])
})

test('rejects playground options, defaults, and props that drift from the public types', async (t) => {
  const root = await buttonFixture(t, {
    files: {
      'apps/docs/lib/button-playground.mjs': playground(['solid', 'primary'], 'ghost'),
      'apps/docs/lib/plain-playground.mjs': playground(null, 'quiet', ', tone: "accent"'),
    },
  })
  assert.deepEqual(await validateDocs(root), [
    "apps/docs/lib/button-playground.mjs: buttonPlaygroundOptions.button.variant (solid, primary) differs from ButtonProps.variant (solid, ghost)",
    "apps/docs/lib/button-playground.mjs: Button playground opens with variant 'ghost' but Button defaults to 'solid'",
    "apps/docs/lib/plain-playground.mjs: Button playground passes variant 'quiet' outside ButtonProps.variant (solid, ghost)",
    'apps/docs/lib/plain-playground.mjs: Button playground passes tone, which is not a ButtonProps prop',
  ])
})

test('checks example prop values in docs code against the props unions', async (t) => {
  const accepted = await buttonFixture(t, {
    files: {
      'docs/components/button.md': '# Button\n\n```tsx\n<Button variant="ghost" icon={<XIcon size="huge" />} onPress={() => go(">")}>Go</Button>\n<XIcon variant="any" />\n```\n\n기본값은 `variant="solid"`이고 `name="x"`는 자유롭다.\n',
      'docs/decisions/old.md': '---\nid: old\nstatus: adopted\nverified: 2026-11-01\n---\n`<Button variant="primary">`\n',
    },
  })
  assert.deepEqual(await validateDocs(accepted), [])

  const rejected = await buttonFixture(t, {
    files: {
      'docs/components/button.md': '# Button\n\n```tsx\n<Button\n  variant="primary"\n  size="md"\n>\n  Save\n</Button>\n```\n\n대신 `variant="quiet"`를 쓴다.\n',
      'docs/guide.md': '# Guide\n\n`<Button size="lg">`\n',
    },
  })
  assert.deepEqual(await validateDocs(rejected), [
    'docs/components/button.md: example variant="primary" is not a ButtonProps variant value (solid, ghost)',
    'docs/components/button.md: example variant="quiet" is not a ButtonProps variant value (solid, ghost)',
    'docs/guide.md: example size="lg" is not a ButtonProps size value (sm, md)',
  ])
})

test('rejects anchor links because the docs site generates no heading ids', async (t) => {
  const root = await fixture(t)
  await writeFile(path.join(root, 'DESIGN.md'), `${REQUIRED_DESIGN}\n[Docs](./docs/README.md) [External](https://example.com/#top)`)
  await writeFile(path.join(root, 'docs/README.md'), '# Docs\n\n```md\n[code](#ignored)\n```\n')
  assert.deepEqual(await validateDocs(root), [])

  await writeFile(
    path.join(root, 'docs/workflow.md'),
    '# Workflow\n\n  ```md\n  [indented](#a)\n  ```\n\n~~~\n[tilde](#b)\n~~~\n\n````md\n```\n[nested](#c)\n````\n\n[code line](../scripts/docs/validate.mjs#L1)\n',
  )
  assert.deepEqual(await validateDocs(root), [])

  await writeFile(path.join(root, 'docs/color.md'), '# Color\n\n[아래](#토큰) [Workflow](./workflow.md#순서)\n')
  await writeFile(
    path.join(root, 'docs/decisions/mobile-components.md'),
    '---\nid: mobile-components\nstatus: proposed\nverified: 2026-11-01\n---\n[규칙](#주석-규칙)\n',
  )
  const reason = 'does not move to a heading because the docs site renders Markdown with remark-gfm only and generates no heading ids; link the document without #'
  assert.deepEqual(await validateDocs(root), [
    `docs/color.md: anchor link #토큰 ${reason}`,
    `docs/color.md: anchor link ./workflow.md#순서 ${reason}`,
    `docs/decisions/mobile-components.md: anchor link #주석-규칙 ${reason}`,
  ])
})

test('reads data attributes inside :is() and reports selectors whose owner class cannot be found', async (t) => {
  const accepted = await buttonFixture(t, {
    files: { 'packages/react/styles.css': '.canon-button:is([data-variant="ghost"], [data-size="sm"]) {}\n' },
  })
  assert.deepEqual(await validateDocs(accepted), [])

  const rejected = await buttonFixture(t, {
    files: { 'packages/react/styles.css': '.canon-button[data-variant="ghost"], [data-size="sm"] {}\n.canon-button > [data-size="md"] {}\n' },
  })
  assert.deepEqual(await validateDocs(rejected), [
    'packages/react/styles.css: cannot find the .canon-* class that owns [data-size="sm"] in selector ".canon-button[data-variant="ghost"], [data-size="sm"]"',
    'packages/react/styles.css: cannot find the .canon-* class that owns [data-size="md"] in selector ".canon-button > [data-size="md"]"',
    "packages/react/styles.css: ButtonProps.size value 'sm' has no [data-size=\"sm\"] rule and is not the default",
  ])
})

const TOKEN_FILES = {
  // cssPath는 실제 build.js처럼 semantic mode 경로 segment를 뺀다.
  'packages/tokens/scripts/build.js': "export const cssPath = (segments) => segments.filter((_, index) => !(segments[0] === 'semantic' && index === 1))\nexport const toKebab = (segment) => String(segment).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()\n",
  'packages/tokens/tokens/semantic.json': JSON.stringify({ semantic: { $type: 'color', light: { surface: { accent: { $value: '#eef' } } } } }),
  'packages/tokens/tokens/typography.json': JSON.stringify({ typography: { label: { $value: { fontSize: '14px', lineHeight: '20px' } } } }),
}

test('requires CSS var() names to come from tokens, local declarations, or runtime variables', async (t) => {
  const css = [
    '.canon-button[data-variant="ghost"] { --canon-button-fill: var(--semantic-surface-accent); }',
    '.canon-button[data-size="sm"] { background: var(--canon-button-fill); font-size: var(--typography-label-font-size); width: var(--trigger-width); }',
  ]
  const accepted = await buttonFixture(t, { files: { ...TOKEN_FILES, 'packages/react/styles.css': css.join('\n') } })
  assert.deepEqual(await validateDocs(accepted), [])

  const typo = [...css, '.canon-button { color: var(--semantic-surface-acent); border-color: var(--canon-button-fil); outline-color: var(--semantic-surface-acent); }']
  const rejected = await buttonFixture(t, { files: { ...TOKEN_FILES, 'packages/react/styles.css': typo.join('\n') } })
  const reason = 'is not a packages/tokens/tokens CSS variable, a variable declared in this file, or a CSS_RUNTIME_VARIABLES entry'
  assert.deepEqual(await validateDocs(rejected), [
    `packages/react/styles.css: var(--semantic-surface-acent) ${reason}`,
    `packages/react/styles.css: var(--canon-button-fil) ${reason}`,
  ])
})

test('checks JSX expression literals, DESIGN.md, and component JSDoc examples', async (t) => {
  const jsdoc = "/**\n * 버튼이다.\n *\n * ### 예시\n * ```tsx\n * <Button variant={'quiet'}>Save</Button>\n * ```\n *\n * 기본값은 `size=\"lg\"`이다.\n */\n"
  const root = await buttonFixture(t, {
    source: BUTTON_SOURCE.replace(FIELD_JSDOC, jsdoc.replace(' */\n', ' *\n * <!-- canon:selection source=docs/components/field.md -->\n * <!-- /canon:selection -->\n */\n')),
    files: {
      'docs/components/button.md': '# Button\n\n```tsx\n<Button variant={"primary"} size={size} icon={<X variant={"any"} />}>Go</Button>\n```\n',
    },
  })
  await writeFile(path.join(root, 'DESIGN.md'), `${REQUIRED_DESIGN}\n\n\`<Button variant="destructive">\``)
  assert.deepEqual(await validateDocs(root), [
    'DESIGN.md: example variant="destructive" is not a ButtonProps variant value (solid, ghost)',
    'docs/components/button.md: example variant="primary" is not a ButtonProps variant value (solid, ghost)',
    'packages/react/src/Button.tsx: example variant="quiet" is not a ButtonProps variant value (solid, ghost)',
    'packages/react/src/Button.tsx: example size="lg" is not a ButtonProps size value (sm, md)',
  ])
})

test('skips inline values in sentences about another component and links inside inline code', async (t) => {
  // Chip은 두 번째 공개 컴포넌트다. Chip 이야기를 하는 문장의 inline 값은 Button으로 대조하지 않는다.
  const source = BUTTON_SOURCE + "export interface ChipProps { label: string }\n" + FIELD_JSDOC + 'export function Chip(_props: ChipProps) { return null }\n'
  const components = `## Implementation coverage matrix\n\n| Component | Public type | Public props |\n| --- | --- | --- |\n| [Button](./button.md) | \`ButtonProps\` | \`label\`, \`variant\`, \`size\`, \`disabled\` |\n| [Chip](./chip.md) | \`ChipProps\` | \`label\` |\n`
  const root = await buttonFixture(t, {
    source,
    files: {
      'packages/react/src/index.ts': "export { Button, Chip } from './Button'\nexport type { ButtonProps, ChipProps } from './Button'\n",
      'docs/components/README.md': components,
      'docs/components/button.md': '# Button\n\n상태 표시는 Chip을 쓰고 Chip은 `variant="outline"`을 쓴다. Button은 `variant="solid"`를 쓴다.\n\n링크 문법은 `[x](#y)`처럼 쓴다.\n',
    },
  })
  assert.deepEqual(await validateDocs(root), [])

  await writeFile(path.join(root, 'docs/components/button.md'), "# Button\n\nChip을 고려한다. Button은 `variant='outline'`을 쓴다.\n")
  assert.deepEqual(await validateDocs(root), [
    'docs/components/button.md: example variant="outline" is not a ButtonProps variant value (solid, ghost)',
  ])
})

test('reads single-quoted and unquoted attribute values in CSS and JSX', async (t) => {
  const root = await buttonFixture(t, {
    files: {
      'packages/react/styles.css': ".canon-button[data-variant=ghost] {}\n.canon-button[data-size='sm'] {}\n.canon-button[data-variant=primary] {}\n",
      'docs/components/button.md': "# Button\n\n```tsx\n<Button variant='quiet'>Go</Button>\n```\n",
    },
  })
  assert.deepEqual(await validateDocs(root), [
    'packages/react/styles.css: .canon-button[data-variant="primary"] is not a ButtonProps or IconButtonProps or ToggleButtonProps variant value',
    'docs/components/button.md: example variant="quiet" is not a ButtonProps variant value (solid, ghost)',
  ])
})

test('compares playground option values as sets', async (t) => {
  const root = await buttonFixture(t, {
    files: { 'apps/docs/lib/button-playground.mjs': playground(['ghost', 'solid', 'ghost'], 'solid') },
  })
  assert.deepEqual(await validateDocs(root), [])
  const missing = await buttonFixture(t, {
    files: { 'apps/docs/lib/button-playground.mjs': playground(['solid', 'solid'], 'solid') },
  })
  assert.deepEqual(await validateDocs(missing), [
    'apps/docs/lib/button-playground.mjs: buttonPlaygroundOptions.button.variant (solid, solid) differs from ButtonProps.variant (solid, ghost)',
  ])
})

test('rejects local absolute paths in tracked text and skips install directories and allowed files', async (t) => {
  const root = await fixture(t)
  await writeFile(path.join(root, 'DESIGN.md'), REQUIRED_DESIGN)
  await writeFile(path.join(root, 'docs/README.md'), '# Docs\n\n설치된 복사본은 `<RUN_DIR>`나 `$HOME` 아래에 둔다. `/Users/<name>/` 같은 자리표시자는 경로가 아니다. 문서 주소 https://example.com/home/docs/ 는 URL이다.\n')
  await mkdir(path.join(root, '.claude'), { recursive: true })
  await writeFile(path.join(root, '.claude/settings.local.json'), '{"dir": "/Users/alice/canon"}\n')
  await mkdir(path.join(root, 'docs/.omc/state'), { recursive: true })
  await writeFile(path.join(root, 'docs/.omc/state/notes.json'), '{"cwd": "/Users/alice/canon"}\n')
  await mkdir(path.join(root, 'scripts/docs'), { recursive: true })
  await writeFile(path.join(root, 'scripts/docs/validate.test.mjs'), "const sample = '/Users/alice/canon'\n")
  await mkdir(path.join(root, 'packages/react/node_modules/x'), { recursive: true })
  await writeFile(path.join(root, 'packages/react/node_modules/x/index.js'), "module.exports = '/home/bob/x'\n")
  assert.deepEqual(await validateDocs(root), [])

  await writeFile(path.join(root, 'docs/guide.md'), '# Guide\n\n복사본은 /Users/alice/canon/에 있다.\n')
  await mkdir(path.join(root, 'evals/agent-usage/tools'), { recursive: true })
  await writeFile(path.join(root, 'evals/agent-usage/tools/run.py'), "ROOT = '/private/tmp/run'\nCA = '~/.ce" + "rts/ca.pem'\n")
  await mkdir(path.join(root, 'packages/tokens/scripts'), { recursive: true })
  await writeFile(path.join(root, 'packages/tokens/scripts/build.js'), "// /home/bob/canon\n")
  await mkdir(path.join(root, 'evals/agent-usage/results/run-1'), { recursive: true })
  await writeFile(path.join(root, 'evals/agent-usage/results/run-1/components.md.diff'), '+ TMPDIR=/var/folders/xy/T\n')
  await writeFile(path.join(root, '.claude/settings.json'), '{"command": "/home/bob/hook.sh"}\n')
  const reason = 'must not be committed; use a repository-relative path or an environment variable'
  assert.deepEqual(await validateDocs(root), [
    `.claude/settings.json:1: local absolute path /home/bob/ ${reason}`,
    `docs/guide.md:3: local absolute path /Users/alice/ ${reason}`,
    `evals/agent-usage/results/run-1/components.md.diff:1: local absolute path /var/folders/ ${reason}`,
    `evals/agent-usage/tools/run.py:1: local absolute path /private/tmp/r ${reason}`,
    `evals/agent-usage/tools/run.py:2: local absolute path ~/${'.ce'}rts ${reason}`,
    `packages/tokens/scripts/build.js:1: local absolute path /home/bob/ ${reason}`,
  ])
})

