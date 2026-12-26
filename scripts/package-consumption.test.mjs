import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { chmod, cp, mkdir, mkdtemp, readFile, readdir, realpath, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

const run = (command, args, cwd) =>
  execFileSync(command, args, { cwd, encoding: 'utf8', stdio: 'pipe' })

test('packed packages work from a consumer project', async (t) => {
  const workDir = await realpath(await mkdtemp(path.join(tmpdir(), 'canon-consumer-')))
  t.after(() => rm(workDir, { recursive: true, force: true }))
  const packDir = path.join(workDir, 'packs')
  const consumerDir = path.join(workDir, 'consumer')

  await mkdir(packDir)
  await mkdir(consumerDir)
  // shortcut: 릴리스 전에는 새 peer 최소 버전으로 패키징한다. 토큰 3.0.0을 배포하면 원본 패키지를 직접 패킹한다.
  const tokensDir = path.join(repoRoot, 'packages/tokens')
  const stagedTokens = path.join(workDir, 'tokens')
  const tokenManifest = require('../packages/tokens/package.json')
  await mkdir(stagedTokens)
  for (const file of tokenManifest.files) {
    await cp(path.join(tokensDir, file), path.join(stagedTokens, file), { recursive: true })
  }
  await writeFile(path.join(stagedTokens, 'package.json'), JSON.stringify({ ...tokenManifest, version: '3.0.0' }))
  run('npm', ['pack', '--pack-destination', packDir], stagedTokens)
  run('npm', ['pack', '--pack-destination', packDir], path.join(repoRoot, 'packages/cli'))
  run('npm', ['pack', '--pack-destination', packDir], path.join(repoRoot, 'packages/react'))

  const archives = await readdir(packDir)
  const tokenArchiveName = archives.find((name) => name.startsWith('canon-tokens-'))
  const cliArchiveName = archives.find((name) => name.startsWith('canon-cli-'))
  const reactArchiveName = archives.find((name) => name.startsWith('canon-react-'))
  assert.ok(tokenArchiveName)
  assert.ok(cliArchiveName)
  assert.ok(reactArchiveName)
  const tokenArchive = path.join(packDir, tokenArchiveName)
  const cliArchive = path.join(packDir, cliArchiveName)
  const reactArchive = path.join(packDir, reactArchiveName)

  const { dependencies: { next } } = require('../apps/docs/package.json')
  await writeFile(
    path.join(consumerDir, 'package.json'),
    JSON.stringify({
      private: true,
      type: 'module',
      dependencies: {
        '@canon/cli': `file:${cliArchive}`,
        '@canon/react': `file:${reactArchive}`,
        '@canon/tokens': `file:${tokenArchive}`,
        next,
        react: '19.3.1',
        'style-dictionary': '^4.1.4',
        'react-dom': '19.3.1',
      },
    }),
  )
  for (const config of ['force', 'legacy-peer-deps']) {
    assert.equal(run('npm', ['config', 'get', config], consumerDir).trim(), 'false')
  }
  run('npm', ['install'], consumerDir)
  run('npm', ['ls', '--all'], consumerDir)

  await writeFile(path.join(consumerDir, 'consumer.cts'), `
    import ReactPackage = require('@canon/react')
    import TokenPackage = require('@canon/tokens')
    const variant: ReactPackage.ButtonVariant = 'primary'
    const spacing: TokenPackage.Tokens['spacing'][200] = TokenPackage.tokens.spacing[200]
    void [ReactPackage.Button, variant, spacing]
  `)
  await writeFile(path.join(consumerDir, 'consumer.mts'), `
    import { Button, type ButtonVariant } from '@canon/react'
    import { tokens, type Tokens } from '@canon/tokens'
    const variant: ButtonVariant = 'primary'
    const spacing: Tokens['spacing'][200] = tokens.spacing[200]
    void [Button, variant, spacing]
  `)
  run(process.execPath, [
    require.resolve('typescript/bin/tsc'),
    '--noEmit', '--strict', '--skipLibCheck', '--module', 'Node16', 'consumer.cts', 'consumer.mts',
  ], consumerDir)
  const ts = require('typescript')
  const compilerOptions = { moduleResolution: ts.ModuleResolutionKind.Node16 }
  for (const name of ['react', 'tokens']) {
    for (const [extension, mode] of [['cts', ts.ModuleKind.CommonJS], ['mts', ts.ModuleKind.ESNext]]) {
      const { resolvedModule } = ts.resolveModuleName(
        `@canon/${name}`, path.join(consumerDir, `consumer.${extension}`), compilerOptions, ts.sys, undefined, undefined, mode,
      )
      const declaration = mode === ts.ModuleKind.CommonJS ? 'index.d.cts' : 'index.d.ts'
      assert.equal(resolvedModule?.resolvedFileName, path.join(consumerDir, 'node_modules/@canon', name, 'dist', declaration))
    }
  }

  await mkdir(path.join(consumerDir, 'app'))
  await writeFile(path.join(consumerDir, 'app/layout.jsx'), `
    import '@canon/tokens/css'
    import '@canon/react/styles.css'
    export default function Layout({ children }) {
      return <html><body>{children}</body></html>
    }
  `)
  await writeFile(path.join(consumerDir, 'app/page.jsx'), `
    import { Button } from '@canon/react'
    export default function Page() {
      return <Button>Save</Button>
    }
  `)
  await mkdir(path.join(consumerDir, 'app/data'))
  await writeFile(path.join(consumerDir, 'app/data/pages.jsx'), `
    'use client'
    import { Pagination } from '@canon/react'
    export default function Pages() {
      return <Pagination aria-label="Reports" page={1} pageCount={3} onPageChange={() => {}} />
    }
  `)
  await writeFile(path.join(consumerDir, 'app/data/page.jsx'), `
    import { ComboBox, EmptyState, ProgressBar, SelectItem, Slider, Stepper, Table, Tag } from '@canon/react'
    import { AspectRatio, FormLayout, FormLayoutGroup, Grid, Section } from '@canon/react'
    import Pages from './pages'
    export default function Page() {
      return <>
        <Section title="Layout" level={2}>
          <Grid columns={2}>
            <AspectRatio ratio="16/9">Preview</AspectRatio>
            <FormLayout actions={<button type="submit">Save</button>}>
              <FormLayoutGroup label="Profile"><input aria-label="Name" /></FormLayoutGroup>
            </FormLayout>
          </Grid>
        </Section>
        <Section level={2} aria-label="Archive">Archived reports</Section>
        <EmptyState title="No reports" level={2} />
        <ProgressBar aria-label="Upload" value={3} maxValue={5} />
        <Table caption="Reports" columns={[{ id: "title", label: "Title" }]} rows={[]} />
        <Pages />
        <Tag>Design</Tag>
        <Slider label="Volume" defaultValue={30} />
        <ComboBox label="Fruit" emptyMessage="No results">
          <SelectItem id="apple">Apple</SelectItem>
        </ComboBox>
        <Stepper label="Checkout" items={['Cart']} current="Cart" completeLabel="Complete" />
      </>
    }
  `)
  await mkdir(path.join(consumerDir, 'app/groups'))
  await writeFile(path.join(consumerDir, 'app/groups/tooltip-option.jsx'), `
    'use client'
    import { ToggleButton, Tooltip } from '@canon/react'

    export function TooltipOption() {
      return <Tooltip trigger={<ToggleButton value="ruler">Ruler</ToggleButton>}>Show ruler.</Tooltip>
    }
  `)
  await writeFile(path.join(consumerDir, 'app/groups/page.jsx'), `
    import { Avatar, AvatarGroup, Button, ButtonGroup, ToggleButton, ToggleButtonGroup, VisuallyHidden } from '@canon/react'
    import { TooltipOption } from './tooltip-option'
    export default function Groups() {
      return (
        <>
          <ButtonGroup aria-label="Actions"><Button>Save</Button></ButtonGroup>
          <ToggleButtonGroup aria-label="Options" defaultValue={['grid', 'ruler']}>
            <ToggleButton value="grid">Grid</ToggleButton>
            <TooltipOption />
          </ToggleButtonGroup>
          <AvatarGroup aria-label="Authors"><Avatar name="Mina Park" /></AvatarGroup>
          <VisuallyHidden>Screen reader text</VisuallyHidden>
        </>
      )
    }
  `)
  await mkdir(path.join(consumerDir, 'app/navigation-groups'))
  await writeFile(path.join(consumerDir, 'app/navigation-groups/page.jsx'), `
    import { Button, Outline, OverflowList, Toolbar } from '@canon/react'

    export default function NavigationGroups() {
      return (
        <>
          <Toolbar aria-label="Edit"><Button>Copy</Button></Toolbar>
          <Outline aria-label="Contents" current="#intro" items={[{ href: "#intro", label: "Intro" }]} />
          <OverflowList items={[{ id: "intro", children: <Button>Intro</Button> }]} overflowLabel="{count} hidden" />
        </>
      )
    }
  `)
  await mkdir(path.join(consumerDir, 'app/content-details'))
  await writeFile(path.join(consumerDir, 'app/content-details/page.jsx'), `
    import { Thumbnail, Timestamp, HoverCard, MetadataList, MetadataListItem } from '@canon/react'

    export default function ContentDetails() {
      return (
        <>
          <Thumbnail alt="Cover" fallback="No image" />
          <Timestamp date="2026-12-26" />
          <p>Read the <HoverCard trigger={<a href="/reports">Report</a>}>Preview</HoverCard> now.</p>
          <MetadataList><MetadataListItem label="Format">PDF</MetadataListItem></MetadataList>
        </>
      )
    }
  `)
  await mkdir(path.join(consumerDir, 'app/interactive-cards'))
  await writeFile(path.join(consumerDir, 'app/interactive-cards/page.jsx'), `
    import { ClickableCard, InfoTip, SelectableCard, SelectableCardGroup } from '@canon/react'

    export default function InteractiveCards() {
      return (
        <>
          <ClickableCard href="/reports">Reports</ClickableCard>
          <SelectableCardGroup aria-label="Plans" selectionMode="single" defaultValue="basic">
            <SelectableCard value="basic">Basic</SelectableCard>
            <SelectableCard value="team">Team</SelectableCard>
          </SelectableCardGroup>
          <InfoTip aria-label="Help">More about plans.</InfoTip>
        </>
      )
    }
  `)
  run('npm', ['exec', '--', 'next', 'build'], consumerDir)
  assert.match(await readFile(path.join(consumerDir, '.next/server/app/index.html'), 'utf8'), /class="canon-button"/)

  const dataHtml = await readFile(path.join(consumerDir, '.next/server/app/data.html'), 'utf8')
  assert.match(dataHtml, /<section class="canon-section"[^>]* aria-labelledby=/)
  assert.match(dataHtml, /<section class="canon-section"[^>]* aria-label="Archive"/)
  assert.match(dataHtml, /class="canon-grid" data-columns="2"/)
  assert.match(dataHtml, /class="canon-aspect-ratio" data-ratio="16\/9"/)
  assert.match(dataHtml, /<fieldset class="canon-form-layout-group"><legend class="canon-form-layout-legend">Profile<\/legend>/)
  assert.match(dataHtml, /class="canon-form-layout-actions"/)
  for (const component of ['empty-state', 'progress-bar', 'table', 'pagination']) {
    assert.ok(dataHtml.includes(`class="canon-${component}"`))
  }
  assert.match(dataHtml, /class="canon-tag /)
  assert.match(dataHtml, /class="canon-slider"/)
  assert.match(dataHtml, /class="canon-combo-box /)
  assert.match(dataHtml, /class="canon-stepper"/)

  const cardsHtml = await readFile(path.join(consumerDir, '.next/server/app/interactive-cards.html'), 'utf8')
  for (const name of ['clickable-card', 'selectable-card-group', 'selectable-card', 'info-tip']) {
    assert.ok(cardsHtml.includes(`class="canon-${name}"`))
  }

  const navigationGroupsHtml = await readFile(path.join(consumerDir, '.next/server/app/navigation-groups.html'), 'utf8')
  assert.match(navigationGroupsHtml, /role="toolbar"/)
  assert.match(navigationGroupsHtml, /aria-current="location"/)
  assert.match(navigationGroupsHtml, /class="canon-overflow-list-item" data-overflow-item=""><button/)
  const contentDetailsHtml = await readFile(path.join(consumerDir, '.next/server/app/content-details.html'), 'utf8')
  assert.match(contentDetailsHtml, /class="canon-thumbnail-fallback">No image</)
  assert.match(contentDetailsHtml, /<time [^>]+dateTime="2026-12-26T00:00:00.000Z"/i)
  assert.match(contentDetailsHtml, /<p>Read the <span class="canon-hover-card"><span><a href="\/reports" aria-expanded="false">Report<\/a><\/span><\/span> now\.<\/p>/)
  assert.match(contentDetailsHtml, /<dt [^>]+>Format<\/dt><dd [^>]+>PDF<\/dd>/)
  const groupsHtml = await readFile(path.join(consumerDir, '.next/server/app/groups.html'), 'utf8')
  for (const name of ['button-group', 'toggle-button-group', 'avatar-group', 'visually-hidden']) {
    assert.ok(groupsHtml.includes(`class="canon-${name}"`))
  }
  assert.equal((groupsHtml.match(/aria-pressed="true"/g) ?? []).length, 2)

  const reactTypes = await readFile(path.join(consumerDir, 'node_modules/@canon/react/dist/index.d.ts'), 'utf8')
  assert.doesNotMatch(reactTypes, /type (?:Aria|Select|TextField)BehaviorProps = Omit/)
  assert.match(reactTypes, /onValueChange/)
  assert.match(reactTypes, /closeOnInteractOutside/)
  assert.match(reactTypes, /closeOnEscape/)
  assert.doesNotMatch(reactTypes, /dismissable|keyboardDismissDisabled/)

  assert.equal(
    run(
      'node',
      ['--input-type=module', '-e', "import { tokens } from '@canon/tokens'; process.stdout.write(tokens.semantic.status.informative.default)"],
      consumerDir,
    ),
    'var(--semantic-status-informative-default)',
  )
  assert.equal(
    run('node', ['-e', "process.stdout.write(require('@canon/tokens').tokens.semantic.status.informative.default)"], consumerDir),
    'var(--semantic-status-informative-default)',
  )

  assert.equal(
    run('node', ['--input-type=module', '-e', "import { Button, Checkbox, Dialog, Field, Menu, MenuItem, NumberField, Popover, RadioGroup, RadioOption, Select, Switch, TextArea, TextField, Tooltip } from '@canon/react'; process.stdout.write(`${Button.name},${Checkbox.name},${Dialog.name},${Field.name},${Menu.name},${MenuItem.name},${NumberField.name},${Popover.name},${RadioGroup.name},${RadioOption.name},${Select.name},${Switch.name},${TextArea.name},${TextField.name},${Tooltip.name}`)"], consumerDir),
    'Button,Checkbox,Dialog,Field,Menu,MenuItem,NumberField,Popover,RadioGroup,RadioOption,Select,Switch,TextArea,TextField,Tooltip',
  )
  assert.equal(
    run('node', [
      // Newer Node versions can otherwise load an ES module through require().
      ...['--no-experimental-require-module'].filter((flag) => process.allowedNodeEnvironmentFlags.has(flag)),
      '-e', "const { Button, Checkbox, Dialog, Field, Menu, MenuItem, NumberField, Popover, RadioGroup, RadioOption, Select, Switch, TextArea, TextField, Tooltip } = require('@canon/react'); process.stdout.write(`${Button.name},${Checkbox.name},${Dialog.name},${Field.name},${Menu.name},${MenuItem.name},${NumberField.name},${Popover.name},${RadioGroup.name},${RadioOption.name},${Select.name},${Switch.name},${TextArea.name},${TextField.name},${Tooltip.name}`)",
    ], consumerDir),
    'Button,Checkbox,Dialog,Field,Menu,MenuItem,NumberField,Popover,RadioGroup,RadioOption,Select,Switch,TextArea,TextField,Tooltip',
  )

  for (const [flags, source] of [
    [['--input-type=module'], "import * as canon from '@canon/react'"],
    [[], "const canon = require('@canon/react')"],
  ]) {
    const names = ['Blockquote', 'Code', 'Kbd', 'StatusDot']
    assert.equal(run('node', [...flags, '-e',
      `${source}; process.stdout.write(${JSON.stringify(names)}.map(name => typeof canon[name]).join(','))`,
    ], consumerDir), 'function,function,function,function')
  }

  const feedbackExports = ['Badge', 'Banner', 'Spinner', 'ToastProvider', 'useToast']
  for (const [flags, source] of [
    [['--input-type=module'], "import * as canon from '@canon/react'"],
    [[], "const canon = require('@canon/react')"],
  ]) {
    const names = JSON.stringify(feedbackExports)
    assert.equal(run('node', [...flags, '-e',
      `${source}; process.stdout.write(${names}.map(name => typeof canon[name]).join(','))`,
    ], consumerDir), feedbackExports.map(() => 'function').join(','))
  }

  for (const [flags, source] of [
    [['--input-type=module'], "import { Text, Heading, Stack } from '@canon/react'"],
    [[], "const { Text, Heading, Stack } = require('@canon/react')"],
  ]) {
    assert.equal(run('node', [...flags, '-e',
      `${source}; process.stdout.write([Text, Heading, Stack].map(component => typeof component).join(','))`,
    ], consumerDir), 'function,function,function')
  }

  for (const [flags, source] of [
    [['--input-type=module'], "import { Link, Divider, Card, List, ListItem } from '@canon/react'"],
    [[], "const { Link, Divider, Card, List, ListItem } = require('@canon/react')"],
  ]) {
    assert.equal(run('node', [...flags, '-e',
      `${source}; process.stdout.write([Link, Divider, Card, List, ListItem].map(component => typeof component).join(','))`,
    ], consumerDir), 'function,function,function,function,function')
  }

  for (const [flags, source] of [
    [['--input-type=module'], "import * as canon from '@canon/react'"],
    [[], "const canon = require('@canon/react')"],
  ]) {
    const names = ['Avatar', 'Skeleton', 'Breadcrumb', 'Accordion', 'AccordionItem']
    assert.equal(run('node', [...flags, '-e',
      `${source}; process.stdout.write(${JSON.stringify(names)}.map(name => typeof canon[name]).join(','))`,
    ], consumerDir), 'function,function,function,function,function')
  }

  for (const [flags, source] of [
    [['--input-type=module'], "import * as canon from '@canon/react'"],
    [[], "const canon = require('@canon/react')"],
  ]) {
    const names = ['EmptyState', 'Pagination', 'ProgressBar', 'Table', 'Tag', 'Slider', 'ComboBox', 'Stepper']
    assert.equal(run('node', [...flags, '-e',
      `${source}; process.stdout.write(${JSON.stringify(names)}.map(name => typeof canon[name]).join(','))`,
    ], consumerDir), names.map(() => 'function').join(','))
  }

  const renderedSelectionSteps = run('node', ['--input-type=module', '-e', `
    import { createElement as h } from 'react';
    import { renderToString } from 'react-dom/server';
    import { Tag, Slider, ComboBox, SelectItem, Stepper } from '@canon/react';
    process.stdout.write(renderToString(h('div', null,
      h(Tag, null, 'Design'),
      h(Slider, { label: 'Volume' }),
      h(ComboBox, { emptyMessage: "No results", label: 'Fruit' }, h(SelectItem, { id: 'apple' }, 'Apple')),
      h(Stepper, { completeLabel: "Complete", label: 'Checkout', items: ['Cart'], current: 'Cart' })
    )));
  `], consumerDir)
  assert.match(renderedSelectionSteps, /class="canon-tag /)
  assert.match(renderedSelectionSteps, /type="range"/)
  assert.match(renderedSelectionSteps, /role="combobox"/)
  assert.match(renderedSelectionSteps, /aria-current="step"/)

  for (const [flags, source] of [
    [['--input-type=module'], "import * as canon from '@canon/react'"],
    [[], "const canon = require('@canon/react')"],
  ]) {
    const names = ['ButtonGroup', 'ToggleButtonGroup', 'AvatarGroup', 'VisuallyHidden', 'Toolbar', 'Outline', 'OverflowList']
    assert.equal(run('node', [...flags, '-e',
      `${source}; process.stdout.write(${JSON.stringify(names)}.map(name => typeof canon[name]).join(','))`,
    ], consumerDir), names.map(() => 'function').join(','))
  }

  for (const [flags, source] of [
    [['--input-type=module'], "import * as canon from '@canon/react'"],
    [[], "const canon = require('@canon/react')"],
  ]) {
    const names = ['Thumbnail', 'Timestamp', 'HoverCard', 'MetadataList', 'MetadataListItem']
    assert.equal(run('node', [...flags, '-e',
      `${source}; process.stdout.write(${JSON.stringify(names)}.map(name => typeof canon[name]).join(','))`,
    ], consumerDir), names.map(() => 'function').join(','))
  }

  for (const [flags, source] of [
    [['--input-type=module'], "import * as canon from '@canon/react'"],
    [[], "const canon = require('@canon/react')"],
  ]) {
    const names = ['ClickableCard', 'SelectableCard', 'SelectableCardGroup', 'InfoTip']
    assert.equal(run('node', [...flags, '-e',
      `${source}; process.stdout.write(${JSON.stringify(names)}.map(name => typeof canon[name]).join(','))`,
    ], consumerDir), 'function,function,function,function')
  }

  const renderedButton = run(
    'node',
    [
      '--input-type=module',
      '-e',
      "import React from 'react'; import { renderToString } from 'react-dom/server'; import { Button } from '@canon/react'; process.stdout.write(renderToString(React.createElement(Button, null, 'Save')));",
    ],
    consumerDir,
  )
  assert.match(renderedButton, /class="canon-button"/)
  assert.match(renderedButton, /data-variant="secondary"/)

  const renderedDialog = run(
    'node',
    [
      '--input-type=module',
      '-e',
      "import React from 'react'; import { renderToString } from 'react-dom/server'; import { Dialog, DialogDescription, DialogTitle, DialogTrigger } from '@canon/react'; process.stdout.write(renderToString(React.createElement(DialogTrigger, null, React.createElement('button', null, 'Open'), React.createElement(Dialog, null, React.createElement(DialogTitle, null, 'Title'), React.createElement(DialogDescription, null, 'Description')))));",
    ],
    consumerDir,
  )
  assert.match(renderedDialog, />Open<\/button>/)

  const renderedSelect = run(
    'node',
    [
      '--input-type=module',
      '-e',
      "import React from 'react'; import { renderToString } from 'react-dom/server'; import { Select, SelectItem } from '@canon/react'; process.stdout.write(renderToString(React.createElement(Select, {label: 'Fruit', name: 'fruit', defaultValue: 'apple'}, React.createElement(SelectItem, {id: 'apple'}, 'Apple'))));",
    ],
    consumerDir,
  )
  assert.match(renderedSelect, /class="canon-select"/)
  assert.match(renderedSelect, /value="apple"/)

  const renderedTextField = run(
    'node',
    [
      '--input-type=module',
      '-e',
      "import React from 'react'; import { renderToString } from 'react-dom/server'; import { TextField } from '@canon/react'; process.stdout.write(renderToString(React.createElement(TextField, {label: 'Email', name: 'email', type: 'email', defaultValue: 'lou@example.com'})));",
    ],
    consumerDir,
  )
  assert.match(renderedTextField, /class="canon-text-field"/)
  assert.match(renderedTextField, /value="lou@example.com"/)

  const renderedTextArea = run(
    'node',
    [
      '--input-type=module',
      '-e',
      "import React from 'react'; import { renderToString } from 'react-dom/server'; import { TextArea } from '@canon/react'; process.stdout.write(renderToString(React.createElement(TextArea, {label: 'Bio', form: 'profile', name: 'bio', defaultValue: 'Designer', rows: 5})));",
    ],
    consumerDir,
  )
  assert.match(renderedTextArea, /class="canon-text-area"/)
  assert.match(renderedTextArea, /<textarea/)
  assert.match(renderedTextArea, /form="profile"/)
  assert.match(renderedTextArea, /name="bio"/)
  assert.match(renderedTextArea, /rows="5"/)
  assert.match(renderedTextArea, />Designer<\/textarea>/)

  const renderedCheckbox = run(
    'node',
    [
      '--input-type=module',
      '-e',
      "import React from 'react'; import { renderToString } from 'react-dom/server'; import { Checkbox } from '@canon/react'; process.stdout.write(renderToString(React.createElement(Checkbox, {form: 'settings', name: 'terms', value: 'accepted', defaultChecked: true}, 'Accept terms')));",
    ],
    consumerDir,
  )
  assert.match(renderedCheckbox, /class="canon-checkbox"/)
  assert.match(renderedCheckbox, /name="terms"/)
  assert.match(renderedCheckbox, /value="accepted"/)
  assert.match(renderedCheckbox, /form="settings"/)
  assert.match(renderedCheckbox, /checked=""/)

  const renderedSwitch = run(
    'node',
    [
      '--input-type=module',
      '-e',
      "import React from 'react'; import { renderToString } from 'react-dom/server'; import { Switch } from '@canon/react'; process.stdout.write(renderToString(React.createElement(Switch, {form: 'settings', name: 'motion', value: 'reduced', defaultChecked: true}, 'Reduce motion')));",
    ],
    consumerDir,
  )
  assert.match(renderedSwitch, /class="canon-switch"/)
  assert.match(renderedSwitch, /name="motion"/)
  assert.match(renderedSwitch, /value="reduced"/)
  assert.match(renderedSwitch, /form="settings"/)
  assert.match(renderedSwitch, /role="switch"/)
  assert.match(renderedSwitch, /checked=""/)

  const renderedRadioGroup = run(
    'node',
    [
      '--input-type=module',
      '-e',
      "import React from 'react'; import { renderToString } from 'react-dom/server'; import { RadioGroup, RadioOption } from '@canon/react'; process.stdout.write(renderToString(React.createElement(RadioGroup, {label: 'Plan', form: 'settings', name: 'plan', defaultValue: 'pro'}, React.createElement(RadioOption, {value: 'free'}, 'Free'), React.createElement(RadioOption, {value: 'pro'}, 'Pro'))));",
    ],
    consumerDir,
  )
  assert.match(renderedRadioGroup, /class="canon-radio-group"/)
  assert.match(renderedRadioGroup, /name="plan"/)
  assert.match(renderedRadioGroup, /value="pro"/)
  assert.match(renderedRadioGroup, /form="settings"/)
  assert.match(renderedRadioGroup, /checked=""/)

  const renderedNumberField = run(
    'node',
    [
      '--input-type=module',
      '-e',
      "import React from 'react'; import { renderToString } from 'react-dom/server'; import { NumberField } from '@canon/react'; process.stdout.write(renderToString(React.createElement(NumberField, {label: 'Quantity', form: 'order', name: 'quantity', defaultValue: 2, minValue: 1, maxValue: 5})));",
    ],
    consumerDir,
  )
  assert.match(renderedNumberField, /class="canon-number-field"/)
  assert.match(renderedNumberField, /name="quantity"/)
  assert.match(renderedNumberField, /form="order"/)
  assert.match(renderedNumberField, /aria-roledescription="Number field"/)
  assert.match(renderedNumberField, /<input type="hidden" form="order" name="quantity" value="2"\/>/)

  const cssPath = run(
    'node',
    ['--input-type=module', '-e', "import { createRequire } from 'node:module'; process.stdout.write(createRequire(import.meta.url).resolve('@canon/tokens/css'))"],
    consumerDir,
  )
  const tokenCss = await readFile(cssPath, 'utf8')
  assert.match(tokenCss, /--semantic-status-informative-default:/)
  assert.match(tokenCss, /--radius-3xl:\s*20px;/)

  const reactCssPath = run(
    'node',
    ['--input-type=module', '-e', "import { createRequire } from 'node:module'; process.stdout.write(createRequire(import.meta.url).resolve('@canon/react/styles.css'))"],
    consumerDir,
  )
  const reactCssEntry = await readFile(reactCssPath, 'utf8')
  const cssImports = [...reactCssEntry.matchAll(/^@import "(\.\/[^"\n]+\.css)";$/gm)]
  const cssParts = await Promise.all(cssImports.map(async ([, specifier]) => {
    const source = await readFile(path.resolve(path.dirname(reactCssPath), specifier), 'utf8')
    assert.doesNotMatch(source, /@import\b/)
    return source
  }))
  assert.equal(cssImports.length, (reactCssEntry.match(/@import\b/g) ?? []).length)
  const reactCss = [...cssParts, reactCssEntry].join('\n')
  for (const component of ['badge', 'banner', 'spinner', 'toast']) {
    assert.match(reactCss, new RegExp(`\\.canon-${component}\\s*\\{`))
  }
  for (const component of ['text', 'heading', 'stack']) {
    assert.match(reactCss, new RegExp(`\\.canon-${component}\\s*\\{`))
  }
  assert.match(reactCss, /\.canon-text\s*\{[^}]*color: var\(--semantic-text-default\)/)
  assert.match(reactCss, /\.canon-text\[data-color="low"\]\s*\{[^}]*color: var\(--semantic-text-low\)/)
  assert.match(reactCss, /\.canon-heading\[data-size="36"\]\s*\{[^}]*font-size: var\(--typography-heading-36-font-size\)/)
  assert.match(reactCss, /\.canon-text\[data-size="13"\]\[data-weight="semibold"\]\s*\{[^}]*font-weight: var\(--typography-body-13-semibold-font-weight\)/)
  assert.match(reactCss, /\.canon-stack\[data-gap="025"\]\s*\{\s*gap: var\(--spacing-025\)/)
  assert.match(reactCss, /\.canon-stack\[data-align="center"\]\s*\{\s*align-items: center/)
  for (const component of ['link', 'divider', 'card', 'list', 'list-item']) {
    assert.match(reactCss, new RegExp(`\\.canon-${component}\\s*\\{`))
  }
  for (const component of ['blockquote', 'code', 'kbd', 'status-dot']) {
    assert.match(reactCss, new RegExp(`\\.canon-${component}\\s*\\{`))
  }
  for (const component of ['avatar', 'skeleton', 'breadcrumb', 'accordion']) {
    assert.match(reactCss, new RegExp(`\\.canon-${component}\\s*\\{`))
  }
  for (const component of ['empty-state', 'pagination', 'progress-bar', 'table', 'tag', 'slider', 'combo-box', 'stepper']) {
    assert.match(reactCss, new RegExp(`\\.canon-${component}\\s*\\{`))
  }
  const dialogOverlay = reactCss.match(/\.canon-dialog-overlay\s*\{([^}]+)\}/)?.[1]
  const dialogPanel = reactCss.match(/\.canon-dialog-modal\s*\{([^}]+)\}/)?.[1]
  assert.match(dialogOverlay, /background:\s*var\(--semantic-overlay-scrim\);/)
  assert.match(dialogPanel, /background:\s*var\(--semantic-surface-raised\);/)
  assert.doesNotMatch(dialogPanel, /(?:box-shadow|border)\s*:/)
  for (const variant of ['primary', 'secondary', 'quiet', 'destructive']) {
    assert.match(reactCss, new RegExp(`\\.canon-button\\[data-variant="${variant}"\\]`))
  }
  for (const size of ['xs', 'sm', 'md', 'lg', 'xl']) {
    assert.match(reactCss, new RegExp(`\\.canon-button\\[data-size="${size}"\\]`))
  }
  assert.match(
    reactCss,
    /\.canon-button\[data-size="xl"\]\s*\{\s*height: var\(--size-56\);\s*--canon-corner-radius: var\(--radius-3xl\);/,
  )
  for (const selector of ['canon-select-trigger', 'canon-select-popover', 'canon-select-item']) {
    assert.match(reactCss, new RegExp(`\\.${selector}`))
  }
  assert.match(reactCss, /\.canon-select-popover,\s*\.canon-tooltip\s*\{[^}]*z-index:\s*100\s*!important;/)
  for (const size of ['sm', 'md', 'lg']) {
    assert.match(reactCss, new RegExp(`\\.canon-text-field-input\\[data-size="${size}"\\]`))
  }
  assert.match(reactCss, /\.canon-text-field\[data-disabled\] \.canon-text-field-input::placeholder/)
  for (const size of ['sm', 'md', 'lg']) {
    assert.match(reactCss, new RegExp(`\\.canon-text-area-input\\[data-size="${size}"\\]`))
  }
  assert.match(reactCss, /\.canon-text-area-input/)
  assert.match(reactCss, /\.canon-checkbox-control/)
  assert.match(reactCss, /\.canon-switch-control/)
  assert.match(reactCss, /\.canon-radio-option-control/)
  assert.match(reactCss, /\.canon-number-field-group/)
  for (const selector of ['canon-tab-list', 'canon-tab-panel', 'canon-segmented-control-option', 'canon-toggle-button']) {
    assert.match(reactCss, new RegExp(`\\.${selector}\\b`))
  }

  for (const exports of [
    "await import('@canon/react')",
    "createRequire(import.meta.url)('@canon/react')",
  ]) {
    assert.equal(
      run('node', ['--input-type=module', '-e',
        `import { createRequire } from 'node:module'; const canon = ${exports};
        process.stdout.write([canon.Tabs, canon.TabList, canon.Tab, canon.TabPanel, canon.SegmentedControl, canon.SegmentedControlOption, canon.ToggleButton].map(component => component.name).join(','))`,
      ], consumerDir),
      'Tabs,TabList,Tab,TabPanel,SegmentedControl,SegmentedControlOption,ToggleButton',
    )
  }

  const stylesheet = path.join(consumerDir, 'src/styles/canon-variables.css')
  const userCss = '/* User stylesheet */\n'
  run('npm', ['exec', '--', 'canon', 'eject'], consumerDir)
  const ejectedTokens = await readdir(path.join(consumerDir, 'canon/tokens'))
  assert.deepEqual(ejectedTokens.sort(), [
    'border.json',
    'brand.json',
    'color.json',
    'control.json',
    'icon.json',
    'motion.json',
    'semantic.json',
    'shadow.json',
    'shape.json',
    'size.json',
    'spacing.json',
    'tint.json',
    'typography.json',
  ])
  assert.match(await readFile(path.join(consumerDir, 'canon/tokens/semantic.json'), 'utf8'), /"informative"/)
  run('node', ['canon/build.mjs'], consumerDir)
  assert.equal(await readFile(stylesheet, 'utf8'), '@import "../../canon/dist/css/variables.css";\n')
  assert.equal(await readFile(path.join(consumerDir, 'canon/dist/css/variables.css'), 'utf8'), tokenCss)
  await writeFile(stylesheet, userCss)
  run('node', ['canon/build.mjs'], consumerDir)
  assert.equal(await readFile(stylesheet, 'utf8'), userCss)

  const buildFile = path.join(consumerDir, 'canon/build.mjs')
  const newBuild = await readFile(buildFile, 'utf8')
  // Template generated by the previous CLI, before app CSS was preserved.
  const legacyBuild = `import { buildTokens } from '@canon/tokens/build'
import StyleDictionary from 'style-dictionary'
import { copyFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const local = (relative) => fileURLToPath(new URL(relative, import.meta.url))

// Build outputs stay in canon/dist; only the stylesheet is copied into the app source.
await buildTokens({ source: local('./tokens/**/*.json'), outDir: local('./dist/'), StyleDictionary })
await mkdir(local('../src/styles/'), { recursive: true })
await copyFile(local('./dist/css/variables.css'), local('../src/styles/canon-variables.css'))
`
  await writeFile(buildFile, legacyBuild)
  await chmod(buildFile, 0o751)
  run('npm', ['exec', '--', 'canon', 'eject'], consumerDir)
  assert.equal(await readFile(buildFile, 'utf8'), newBuild)
  if (process.platform !== 'win32') assert.equal((await stat(buildFile)).mode & 0o777, 0o751)
  const canonDir = path.dirname(buildFile)
  const backups = async () => Promise.all((await readdir(canonDir))
    .filter((name) => name.startsWith('.eject-backup-'))
    .map((name) => readFile(path.join(canonDir, name, 'build.mjs'), 'utf8')))
  assert.deepEqual(await backups(), [legacyBuild])
  run('node', ['canon/build.mjs'], consumerDir)
  assert.equal(await readFile(stylesheet, 'utf8'), userCss)

  const customBuild = legacyBuild + '\n// User edits\n'
  await writeFile(buildFile, customBuild)
  assert.match(run('npm', ['exec', '--', 'canon', 'eject'], consumerDir), /CSS를 덮어쓰는지 확인/)
  assert.equal(await readFile(buildFile, 'utf8'), customBuild)
  assert.equal(await readFile(stylesheet, 'utf8'), userCss)

  const fixture = path.join(workDir, 'migration.cjs')
  const cli = path.join(consumerDir, 'node_modules/@canon/cli/dist/index.js')
  const ejectWith = async (code) => {
    await writeFile(fixture, `const fs = require('node:fs').promises\n${code}`)
    return () => run(process.execPath, ['--require', fixture, cli, 'eject'], consumerDir)
  }

  await writeFile(buildFile, legacyBuild)
  const editBeforeMove = await ejectWith(`
    const rename = fs.rename
    fs.rename = async (source, destination) => {
      if (source.endsWith('build.mjs')) await fs.appendFile(source, '\\n// User edits\\n')
      else await fs.appendFile(destination, '\\n// User edits\\n')
      await rename(source, destination)
    }
  `)
  editBeforeMove()
  assert.equal(await readFile(buildFile, 'utf8'), customBuild)
  assert.deepEqual(await backups(), [legacyBuild])

  await writeFile(buildFile, legacyBuild)
  const recreateBeforeInstall = await ejectWith(`
    const link = fs.link
    fs.link = async (source, destination) => {
      if (!source.includes('.eject-backup-')) {
        await fs.writeFile(destination, '// concurrent build script\\n', { flag: 'wx' })
      }
      await link(source, destination)
    }
  `)
  assert.match(recreateBeforeInstall(), /원본 빌드 스크립트 보관/)
  assert.equal(await readFile(buildFile, 'utf8'), '// concurrent build script\n')
  assert.deepEqual(await backups(), [legacyBuild, legacyBuild])
  run('npm', ['exec', '--', 'canon', 'eject'], consumerDir)
  assert.equal(await readFile(buildFile, 'utf8'), '// concurrent build script\n')

  await writeFile(buildFile, legacyBuild)
  const unsupportedWithCleanupError = await ejectWith(`
    const path = require('node:path')
    const remove = fs.rm
    const link = fs.link
    fs.link = async (source, destination) => {
      if (source.includes('.eject-backup-')) return link(source, destination)
      throw Object.assign(new Error('simulated unsupported hardlinks'), { code: 'ENOTSUP' })
    }
    fs.rm = async (file, options) => {
      await remove(file, options)
      if (path.basename(file).startsWith('.eject-') && !options.recursive) {
        throw Object.assign(new Error('simulated cleanup error'), { code: 'EPERM' })
      }
    }
  `)
  assert.throws(unsupportedWithCleanupError, (error) => {
    assert.equal(error.status, 1)
    assert.match(error.stderr, /ENOTSUP/)
    assert.match(error.stderr, /EPERM/)
    return true
  })
  assert.equal(await readFile(buildFile, 'utf8'), legacyBuild)
  assert.deepEqual(await backups(), [legacyBuild, legacyBuild])
  assert.ok((await readdir(canonDir)).every((name) => !name.startsWith('.eject-') || name.startsWith('.eject-backup-')))
  run('npm', ['exec', '--', 'canon', 'eject'], consumerDir)
  assert.equal(await readFile(buildFile, 'utf8'), newBuild)

  await writeFile(buildFile, legacyBuild)
  const unsupported = await ejectWith(`
    fs.link = async () => {
      throw Object.assign(new Error('simulated unsupported hardlinks'), { code: 'ENOTSUP' })
    }
  `)
  assert.throws(unsupported, (error) => {
    assert.equal(error.status, 1)
    assert.match(error.stderr, /ENOTSUP/)
    assert.match(error.stdout, /원본 빌드 스크립트 보관/)
    return true
  })
  await assert.rejects(readFile(buildFile), { code: 'ENOENT' })
  assert.deepEqual(await backups(), [legacyBuild, legacyBuild, legacyBuild, legacyBuild])
  run('npm', ['exec', '--', 'canon', 'eject'], consumerDir)
  assert.equal(await readFile(buildFile, 'utf8'), newBuild)
  run('node', ['canon/build.mjs'], consumerDir)
  assert.equal(await readFile(stylesheet, 'utf8'), userCss)
})
