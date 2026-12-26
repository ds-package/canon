import { runInNewContext } from 'node:vm'
import { appearanceScript } from './appearance.mjs'
import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import test from 'node:test'

import { parseDocument, readDocuments, sourceToRoute, toWebHref } from './docs.mjs'
import { getNavigationMode, getNavigationSections, groupNavigationDocuments } from './navigation.mjs'
import { searchDocuments } from './search.mjs'
import { getButtonPlaygroundModel, initialButtonPlaygroundState } from './button-playground.mjs'
import { getFieldPlaygroundModel } from './field-playground.mjs'
import { getChoicePlaygroundModel } from './choice-playground.mjs'
import { feedbackExamples, spinnerSizes } from './feedback-playground.mjs'
import { avatarSizes, skeletonShapes } from './content-navigation-playground.mjs'
import { orderSteps, tagTones } from './selection-steps-playground.mjs'

import { menuPlaygroundJsx } from './menu-playground.mjs'
import { popoverPlaygroundJsx } from './popover-playground.mjs'
import { statusDotExamples } from './typography-status-playground.mjs'
import { tooltipPlaygroundJsx } from './tooltip-playground.mjs'

test('selection and step examples exercise every tone and all three step positions', () => {
  assert.deepEqual(tagTones.map(([tone]) => tone), ['neutral', 'informative', 'positive', 'notice', 'negative'])
  assert.equal(orderSteps.length, 3)
  assert.equal(new Set(orderSteps).size, 3)
})

test('article links and the current sidebar item have non-color cues', async () => {
  const css = await readFile(new URL('../app/globals.css', import.meta.url), 'utf8')
  assert.match(css, /\.markdown a\s*\{[^}]*text-decoration:\s*underline\b/)
  assert.match(css, /\.sidebar-links a\[aria-current="page"\]\s*\{[^}]*border-inline-start-color:\s*currentColor/)
})

test('builds focused documentation and component navigation from authored metadata', () => {
  const documents = [
    { route: '/', title: 'Canon' },
    { route: '/docs/button', title: 'Button', navigation: 'component' },
    { route: '/docs/color', title: 'Color', navigation: 'foundation', navigationOrder: 1 },
    { route: '/docs/components', title: 'Components', navigation: 'component' },
    { route: '/docs', title: 'Docs', navigation: 'getting-started', navigationOrder: 1 },
    { route: '/docs/decisions/platform', title: 'Platform', navigation: 'architecture', navigationOrder: 1 },
    { route: '/docs/text-field', title: 'TextField', navigation: 'component' },
  ]

  assert.deepEqual(groupNavigationDocuments(documents), {
    components: [documents[3], documents[1], documents[6]],
    sections: [
      { key: 'getting-started', title: 'Getting started', documents: [documents[4]] },
      { key: 'foundation', title: 'Foundations', documents: [documents[2]] },
      { key: 'architecture', title: 'Architecture', documents: [documents[5]] },
    ],
  })

  const navigation = groupNavigationDocuments(documents)
  assert.equal(getNavigationMode(navigation, '/docs/button/'), 'components')
  assert.equal(getNavigationMode(navigation, '/docs/color'), 'docs')
  assert.equal(getNavigationMode(navigation, '/'), 'home')
  assert.deepEqual(getNavigationSections(navigation, '/docs/button/'), [
    { key: 'components', title: 'Components', documents: navigation.components },
  ])
  assert.deepEqual(getNavigationSections(navigation, '/docs/color'), navigation.sections)
  assert.deepEqual(getNavigationSections(navigation, '/'), navigation.sections)
})

test('component navigation metadata covers the complete authored component corpus', async () => {
  const componentRoutes = (await readDocuments())
    .filter((document) => document.navigation === 'component')
    .map((document) => document.route)

  assert.deepEqual(componentRoutes, [
    '/docs/components/accordion',
    '/docs/components/aspect-ratio',
    '/docs/components/avatar-group',
    '/docs/components/avatar',
    '/docs/components/badge',
    '/docs/components/banner',
    '/docs/components/blockquote',
    '/docs/components/breadcrumb',
    '/docs/components/button-group',
    '/docs/components/button',
    '/docs/components/card',
    '/docs/components/checkbox',
    '/docs/components/clickable-card',
    '/docs/components/code',
    '/docs/components/combo-box',
    '/docs/components/dialog',
    '/docs/components/divider',
    '/docs/components/empty-state',
    '/docs/components/field',
    '/docs/components/form-layout',
    '/docs/components/grid',
    '/docs/components/heading',
    '/docs/components/hover-card',
    '/docs/components/icon-button',
    '/docs/components/info-tip',
    '/docs/components/kbd',
    '/docs/components/link',
    '/docs/components/list-item',
    '/docs/components/menu',
    '/docs/components/metadata-list',
    '/docs/components/number-field',
    '/docs/components/outline',
    '/docs/components/overflow-list',
    '/docs/components/pagination',
    '/docs/components/popover',
    '/docs/components/progress-bar',
    '/docs/components/radio-group',
    '/docs/components',
    '/docs/components/section',
    '/docs/components/segmented-control',
    '/docs/components/select',
    '/docs/components/selectable-card-group',
    '/docs/components/selectable-card',
    '/docs/components/skeleton',
    '/docs/components/slider',
    '/docs/components/spinner',
    '/docs/components/stack',
    '/docs/components/status-dot',
    '/docs/components/stepper',
    '/docs/components/switch',
    '/docs/components/table',
    '/docs/components/tabs',
    '/docs/components/tag',
    '/docs/components/text-area',
    '/docs/components/text-field',
    '/docs/components/text',
    '/docs/components/thumbnail',
    '/docs/components/timestamp',
    '/docs/components/toast-provider',
    '/docs/components/toggle-button-group',
    '/docs/components/toggle-button',
    '/docs/components/toolbar',
    '/docs/components/tooltip',
    '/docs/components/visually-hidden',
  ])
})

test('the StatusDot preview pairs each tone with visible status text', () => {
  assert.deepEqual(statusDotExamples.map(([tone]) => tone), ['neutral', 'informative', 'positive', 'notice', 'negative'])
  assert.ok(statusDotExamples.every(([, label]) => label.trim()))
})

test('content previews cover the Avatar sizes and Skeleton shapes', () => {
  assert.deepEqual(avatarSizes, ['sm', 'md', 'lg'])
  assert.deepEqual(skeletonShapes.map(([shape]) => shape), ['text', 'rectangle', 'circle'])
})

test('choice playgrounds copy the same size and initial states shown in the preview', () => {
  const tabs = getChoicePlaygroundModel('tabs', 'sm')
  assert.match(tabs.jsx, /<Tabs size="sm" defaultValue="overview">/)
  assert.match(tabs.jsx, /<Tab id="reports" disabled>/)
  assert.match(tabs.jsx, /<TabPanel id="reports">/)
  const segments = getChoicePlaygroundModel('segmented-control')
  assert.match(segments.jsx, /aria-label="View" defaultValue="grid"/)
  assert.match(segments.jsx, /value="map" disabled/)
  const toggle = getChoicePlaygroundModel('toggle-button', 'lg')
  assert.match(toggle.jsx, /size="lg" defaultChecked>Show grid/)
  assert.match(toggle.jsx, /size="lg" disabled>Show guides/)
  assert.match(toggle.jsx, /size="lg" defaultChecked disabled>Show rulers/)
})

test('feedback playgrounds cover every tone and spinner size', () => {
  assert.deepEqual(feedbackExamples.map(({ tone }) => tone), ['neutral', 'informative', 'positive', 'notice', 'negative'])
  assert.deepEqual(spinnerSizes, ['sm', 'md', 'lg'])
})

test('Field playground configures each preview state', () => {
  const basic = getFieldPlaygroundModel('basic')
  assert.deepEqual(basic.fieldProps, { label: '이메일' })
  assert.equal(basic.defaultValue, '')
  assert.equal(getFieldPlaygroundModel('description').fieldProps.description, '회사 이메일을 입력해 주세요.')
  const error = getFieldPlaygroundModel('error')
  assert.deepEqual(error.fieldProps, { label: '이메일', invalid: true, errorMessage: '이메일 주소의 형식을 확인해 주세요.' })
  assert.equal(error.defaultValue, 'lou@')
  assert.equal(error.jsx, [
    '<Field label="이메일" invalid errorMessage="이메일 주소의 형식을 확인해 주세요.">',
    '  {(controlProps) => <input {...controlProps} type="email" placeholder="lou@example.com" defaultValue="lou@" />}',
    '</Field>',
  ].join('\n'))
  assert.deepEqual(getFieldPlaygroundModel('disabled').fieldProps, { label: '이메일', disabled: true })
})

test('authored navigation metadata covers the complete left navigation corpus', async () => {
  const navigation = groupNavigationDocuments(await readDocuments())

  assert.deepEqual(
    navigation.sections.map((section) => ({
      key: section.key,
      routes: section.documents.map((document) => document.route),
    })),
    [
      { key: 'getting-started', routes: ['/docs', '/docs/guides', '/docs/guides/overlays'] },
      { key: 'foundation', routes: ['/docs/foundations/color', '/docs/foundations/typography', '/docs/foundations/icons', '/docs/foundations/properties', '/docs/foundations/motion'] },
      {
        key: 'architecture',
        routes: [
          '/docs/decisions/docs-platform',
          '/docs/decisions/interaction-foundation',
          '/docs/decisions/mobile-foundation',
          '/docs/decisions/action-style',
          '/docs/decisions/mobile-tokens',
          '/docs/decisions/mobile-components',
          '/docs/decisions/alert-dialog',
        ],
      },
    ],
  )
})

test('maps authored source paths and relative Markdown links to stable web routes', () => {
  assert.equal(sourceToRoute('DESIGN.md'), '/')
  assert.equal(sourceToRoute('docs/README.md'), '/docs')
  assert.equal(sourceToRoute('docs/guides/README.md'), '/docs/guides')
  assert.equal(sourceToRoute('docs/color.md'), '/docs/color')
  assert.equal(toWebHref('./typography.md#roles', 'docs/color.md'), '/docs/typography#roles')
  assert.equal(toWebHref('../DESIGN.md', 'docs/README.md'), '/')
  assert.equal(toWebHref('./maintainers/figma-workflow.md#1-environment', 'docs/README.md'), 'https://github.com/whatever-you-like-hub/canon/blob/main/docs/maintainers/figma-workflow.md#1-environment')
  assert.equal(toWebHref('./tools/ramps.py', 'docs/color.md'), 'https://github.com/whatever-you-like-hub/canon/blob/main/docs/tools/ramps.py')
  assert.equal(toWebHref('./tools/figma-plugins/type-styles', 'docs/typography.md'), 'https://github.com/whatever-you-like-hub/canon/tree/main/docs/tools/figma-plugins/type-styles')
  assert.equal(toWebHref('https://react-aria.adobe.com/', 'docs/README.md'), 'https://react-aria.adobe.com/')
})

test('Button playground preview settings and copied JSX share the Canon public interface', () => {
  const model = getButtonPlaygroundModel(initialButtonPlaygroundState)
  assert.deepEqual(model.componentProps, {
    variant: 'secondary',
    size: 'lg',
    disabled: false,
    pending: false,
  })
  assert.equal(model.component, 'Button')
  assert.match(model.jsx, /<Button variant="secondary" size="lg">Save changes<\/Button>/)
  assert.doesNotMatch(model.jsx, /react-aria-components|className=|style=/)

  const icon = getButtonPlaygroundModel({
    ...initialButtonPlaygroundState,
    component: 'icon',
    variant: 'quiet',
    size: 'xl',
    disabled: true,
    pending: true,
    shape: 'round',
  })
  assert.equal(icon.component, 'IconButton')
  assert.deepEqual(icon.componentProps, {
    variant: 'quiet',
    size: 'xl',
    disabled: true,
    pending: true,
    shape: 'round',
    'aria-label': 'Close',
  })
  assert.match(icon.jsx, /<IconButton/)
  assert.equal(getButtonPlaygroundModel({ ...initialButtonPlaygroundState, component: 'icon', variant: 'destructive' }).componentProps.variant, 'secondary')
  assert.match(icon.jsx, /icon=\{<XIcon \/>\}/)
  assert.match(icon.jsx, /size="xl"/)
  assert.match(icon.jsx, /aria-label="Close"/)
  assert.match(icon.jsx, /disabled/)
  assert.match(icon.jsx, /pending/)
})

test('extracts the document index fields without creating another prose source', () => {
  const document = parseDocument('docs/example.md', '---\nverified: 2026-11-01\n---\n# Example\n\n## Details\n\nUse **tokens**.')
  assert.deepEqual(document.headings, ['Example', 'Details'])
  assert.equal(document.title, 'Example')
  assert.equal(document.body, 'Example Details Use tokens.')
})

test('indexes every Canon source and ranks title, headings, then body matches', async () => {
  const documents = await readDocuments()
  assert.ok(documents.some((document) => document.route === '/'))
  assert.ok(documents.some((document) => document.route === '/docs'))

  const fixtures = [
    { title: 'Body match', headings: [], body: 'React Aria를 사용한다.', route: '/body' },
    { title: 'Heading match', headings: ['React Aria'], body: '', route: '/heading' },
    { title: 'React Aria', headings: [], body: '', route: '/title' },
  ]
  assert.deepEqual(searchDocuments(fixtures, 'React Aria').map(({ route }) => route), ['/title', '/heading', '/body'])
  assert.equal(searchDocuments(documents, 'React Aria Components responsibility boundaries')[0]?.route, '/docs/decisions/interaction-foundation')
})

test('excludes maintainer Markdown from routes, navigation, and search', async (t) => {
  const root = await mkdtemp(path.join(tmpdir(), 'canon-private-docs-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  await mkdir(path.join(root, 'docs/maintainers/components'), { recursive: true })
  await writeFile(path.join(root, 'DESIGN.md'), '# Canon\n')
  await writeFile(path.join(root, 'docs/README.md'), '---\nnavigation: getting-started\n---\n# 시작\n')
  await writeFile(
    path.join(root, 'docs/maintainers/components/README.md'),
    '---\nnavigation: component\n---\n# 내부 컴포넌트 제작 규칙\n\n세트 정렬 내부 우선순위입니다.\n',
  )

  const documents = await readDocuments(root)
  assert.deepEqual(documents.map((document) => document.route), ['/', '/docs'])
  assert.deepEqual(groupNavigationDocuments(documents).components, [])
  assert.deepEqual(searchDocuments(documents, '세트 정렬 내부 우선순위'), [])
})

test('overlay playgrounds show examples of the public JSX API', () => {
  assert.match(menuPlaygroundJsx, /<Menu trigger=.+[\s\S]+<MenuItem id=/)
  assert.match(popoverPlaygroundJsx, /<Popover trigger=.+[\s\S]+<Checkbox>/)
  assert.match(tooltipPlaygroundJsx, /<Tooltip trigger=.+[\s\S]+<\/Tooltip>/)
})

test('appearance startup restores supported choices and falls back on invalid or unavailable storage', () => {
  for (const [getItem, expected] of [
    [(key) => ({ 'canon-docs-theme': 'dark', 'canon-docs-shape': 'sharp' })[key], { theme: 'dark', shape: 'sharp' }],
    [() => 'constructor', { theme: 'system', shape: 'default' }],
    [() => { throw new Error('Storage unavailable') }, { theme: 'system', shape: 'default' }],
  ]) {
    const dataset = {}
    runInNewContext(appearanceScript, { document: { documentElement: { dataset } }, localStorage: { getItem } })
    assert.deepEqual(dataset, expected)
  }
})
