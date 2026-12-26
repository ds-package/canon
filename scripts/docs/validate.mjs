import { execFileSync } from 'node:child_process'
import { readFile, readdir, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import ts from 'typescript'

import { isCheckedPath, SKIPPED_SEGMENTS } from './inputs.mjs'
import { SELECTION_END, SELECTION_START_PREFIX, selectionDocPath } from './sync-comments.mjs'

const REQUIRED_DECISION_FIELDS = ['id', 'status', 'verified']
const DECISION_STATUSES = new Set(['proposed', 'adopted', 'superseded', 'deprecated'])
const ROUTE_DOCUMENTS = ['DESIGN.md', 'docs/README.md']
const RUNTIME_STATUS_DOCUMENTS = [
  'docs/README.md',
  'docs/guides/README.md',
  'docs/decisions/interaction-foundation.md',
]
const RUNTIME_STATUS_COMPONENTS = ['Button', 'IconButton', 'Checkbox', 'Dialog', 'Menu', 'NumberField', 'Popover', 'RadioGroup', 'Select', 'Switch', 'TextField', 'TextArea', 'Tooltip']
const REQUIRED_DESIGN_ROUTES = [
  ['token naming', '컬러 토큰의 이름', './docs/foundations/color.md'],
  ['Figma migration', 'Figma 변수, 스타일, 컴포넌트를 안전하게 변경한다', './docs/maintainers/figma-workflow.md'],
  ['component property model', 'React props, runtime 상태, Figma property의 책임과 이름을 정한다', './docs/foundations/properties.md'],
  ['interaction decision', 'interaction foundation', './docs/decisions/interaction-foundation.md'],
  ['docs platform decision', 'docs web, search, playground', './docs/decisions/docs-platform.md'],
  ['component selection', '제품 상황에 맞는 컴포넌트를 고른다', './docs/guides/README.md'],
]
const GENERATED_DOCS_APP_DIRS = new Set(['node_modules', '.next', 'out'])

const displayPath = (root, file) => path.relative(root, file).split(path.sep).join('/')

function isWithin(root, target) {
  const relative = path.relative(root, target)
  return relative !== '..' && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative)
}

function readFrontmatter(source) {
  // shortcut: supports flat scalar metadata only, use a YAML parser when decisions need nested fields.
  if (!source.startsWith('---\n') && !source.startsWith('---\r\n')) return {}
  const lines = source.split(/\r?\n/)
  const end = lines.indexOf('---', 1)
  if (end === -1) return {}

  return Object.fromEntries(
    lines
      .slice(1, end)
      .map((line) => line.match(/^([A-Za-z][\w-]*):\s*(.*?)\s*$/))
      .filter(Boolean)
      .map((match) => [match[1], match[2].replace(/^(['"])(.*)\1$/, '$2')]),
  )
}

function localLinks(source) {
  // shortcut: validates inline links only, use a Markdown parser when docs adopt reference-style links.
  const links = []
  const pattern = /!?\[[^\]]*\]\(\s*(?:<([^>]+)>|([^\s)]+))(?:\s+["'][^"']*["'])?\s*\)/g
  for (const match of source.matchAll(pattern)) links.push(match[1] ?? match[2])
  return links.filter((link) => !link.startsWith('#') && !/^[A-Za-z][A-Za-z\d+.-]*:/.test(link))
}

const isFile = (file) => stat(file).then((stats) => stats.isFile(), () => false)

async function validateRouteLinks(root, errors) {
  for (const relativeSource of ROUTE_DOCUMENTS) {
    const sourcePath = path.join(root, relativeSource)
    let source
    try {
      source = await readFile(sourcePath, 'utf8')
    } catch {
      errors.push(`${relativeSource}: missing route document`)
      continue
    }

    const links = localLinks(source)
    if (relativeSource === 'DESIGN.md') {
      const lines = source.split(/\r?\n/)
      for (const [name, question, target] of REQUIRED_DESIGN_ROUTES) {
        const paired = lines.some((line) => line.includes(question) && localLinks(line).includes(target))
        if (!paired) errors.push(`DESIGN.md: missing ${name} route ${target}`)
      }
      if (!source.includes('추정하지 않고 미확인으로 남긴다')) {
        errors.push('DESIGN.md: missing unconfirmed-question fallback')
      }
    }

    for (const rawLink of links) {
      const cleanLink = rawLink.split(/[?#]/, 1)[0]
      if (!cleanLink) continue
      let target
      try {
        target = path.resolve(path.dirname(sourcePath), decodeURIComponent(cleanLink))
        if (!isWithin(root, target)) {
          errors.push(`${relativeSource}: local link escapes repository ${rawLink}`)
          continue
        }
        await stat(target)
      } catch {
        errors.push(`${relativeSource}: missing local link ${rawLink}`)
      }
    }
  }
}

async function validateDecisions(root, errors) {
  const decisionsDir = path.join(root, 'docs/decisions')
  let files
  try {
    files = (await readdir(decisionsDir, { withFileTypes: true }))
      .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
      .map((entry) => path.join(decisionsDir, entry.name))
      .sort()
  } catch {
    errors.push('docs/decisions: missing directory')
    return
  }

  const ids = new Map()
  for (const file of files) {
    const relativeFile = displayPath(root, file)
    const metadata = readFrontmatter(await readFile(file, 'utf8'))
    for (const field of REQUIRED_DECISION_FIELDS) {
      if (!metadata[field]) errors.push(`${relativeFile}: missing frontmatter field ${field}`)
    }
    if (metadata.status && !DECISION_STATUSES.has(metadata.status)) {
      errors.push(`${relativeFile}: unsupported status ${metadata.status}`)
    }
    if (metadata.verified && !/^\d{4}-\d{2}-\d{2}$/.test(metadata.verified)) {
      errors.push(`${relativeFile}: verified must match YYYY-MM-DD`)
    }
    if (metadata.id) {
      const first = ids.get(metadata.id)
      if (first) errors.push(`${relativeFile}: duplicate decision id ${metadata.id} (first: ${first})`)
      else ids.set(metadata.id, relativeFile)
    }
  }
}

async function validateDocsApp(root, errors) {
  async function scan(directory) {
    let entries
    try {
      entries = await readdir(directory, { withFileTypes: true })
    } catch (error) {
      if (error.code === 'ENOENT') return
      throw error
    }

    for (const entry of entries.sort((left, right) => left.name.localeCompare(right.name))) {
      if (entry.isDirectory()) {
        if (!GENERATED_DOCS_APP_DIRS.has(entry.name)) await scan(path.join(directory, entry.name))
      } else if (/\.mdx?$/.test(entry.name)) {
        const file = path.join(directory, entry.name)
        errors.push(`${displayPath(root, file)}: authored docs prose must live outside apps/docs`)
      }
    }
  }

  await scan(path.join(root, 'apps/docs'))
}

async function validateRuntimeStatus(root, errors) {
  try {
    await stat(path.join(root, 'packages/react/package.json'))
  } catch {
    return
  }

  for (const file of RUNTIME_STATUS_DOCUMENTS) {
    let source = ''
    try {
      source = await readFile(path.join(root, file), 'utf8')
    } catch {}
    if (!source.includes('@canon/react')) errors.push(`${file}: missing @canon/react runtime status`)
    // The getting-started guide shows one example. Runtime references list the full inventory.
    if (file === 'docs/README.md') continue
    for (const component of RUNTIME_STATUS_COMPONENTS) {
      if (!source.includes(component)) errors.push(`${file}: missing ${component} runtime status`)
    }
  }
}

const CONTRACT_NAME_COLUMN = '이름'

// Names a React public prop may use: backticked names in the 이름 column of the tables in `## Shared contract`
// and `### React`. Other columns hold types, defaults, and forbidden or adapter-internal names
// (`'md'`, `string | undefined`, `isOpen`). Prose and the iOS·Android table are not read.
function readContractNames(source, errors) {
  const sections = [
    source.match(/(?:^|\n)## Shared contract[ \t]*\n([\s\S]*?)(?=\n## |$)/)?.[1],
    source.match(/(?:^|\n)### React[ \t]*\n([\s\S]*?)(?=\n## |\n### |$)/)?.[1],
  ]
  if (sections.some((section) => section === undefined)) {
    errors.push('docs/foundations/properties.md: missing Shared contract or Platform translations React section')
    return null
  }

  const names = new Set()
  // shortcut: reads unindented pipe tables only, use a Markdown parser when tables move into lists or code fences.
  for (const section of sections) {
    for (const table of section.match(/(?:^\|.*\n?)+/gm) ?? []) {
      const [header, , ...rows] = table.trimEnd().split('\n').map((line) => line.split(/(?<!\\)\|/).slice(1, -1))
      const column = header.findIndex((cell) => cell.trim() === CONTRACT_NAME_COLUMN)
      if (column === -1) continue
      for (const cells of rows) {
        for (const name of (cells[column] ?? '').matchAll(/`([^`]+)`/g)) names.add(name[1])
      }
    }
  }
  if (!names.size) {
    errors.push('docs/foundations/properties.md: Shared contract and React translation tables name no props in an 이름 column')
    return null
  }
  return names
}

// 공개 props 타입의 prop이 문자열 literal union이면 그 값 목록을, 아니면 null을 돌려준다.
function literalUnion(checker, type, name) {
  const symbol = type && checker.getPropertyOfType(type, name)
  if (!symbol) return null
  const propType = checker.getNonNullableType(checker.getTypeOfSymbol(symbol))
  const members = propType.isUnion() ? propType.types : [propType]
  // `size?: 13 | 14`처럼 숫자 literal union도 CSS 속성값과 같은 문자열로 읽는다.
  return members.every((member) => member.isStringLiteral() || member.isNumberLiteral()) ? members.map((member) => String(member.value)) : null
}

// 공개 컴포넌트 함수의 첫 인자 `{ prop = 값 }: XxxProps`에서 literal 기본값을 읽는다.
// 결과는 컴포넌트 이름마다 `{ propsType, defaults }`다.
function readComponentDefaults(componentSymbols) {
  const result = new Map()
  for (const [component, target] of componentSymbols) {
    const declaration = target.declarations.find((node) => ts.isFunctionDeclaration(node))
    const parameter = declaration?.parameters[0]
    if (!parameter?.type || !ts.isTypeReferenceNode(parameter.type)) continue
    const defaults = new Map()
    if (ts.isObjectBindingPattern(parameter.name)) {
      for (const element of parameter.name.elements) {
        if (!element.initializer || element.dotDotDotToken) continue
        const key = element.propertyName ?? element.name
        const name = ts.isStringLiteral(key) || ts.isIdentifier(key) ? key.text : key.getText()
        const initializer = element.initializer
        if (ts.isStringLiteral(initializer)) defaults.set(name, initializer.text)
        else if (ts.isNumericLiteral(initializer)) defaults.set(name, Number(initializer.text))
        else if (initializer.kind === ts.SyntaxKind.TrueKeyword) defaults.set(name, true)
        else if (initializer.kind === ts.SyntaxKind.FalseKeyword) defaults.set(name, false)
      }
    }
    result.set(component, { propsType: parameter.type.typeName.getText(), defaults })
  }
  return result
}

const formatValues = (values) => values.join(', ')

const REACT_STYLES_PATH = 'packages/react/styles.css'
// `packages/react/styles.css`에서 값을 대조하는 data 속성이다. 각 이름은 같은 이름의 public prop을 DOM에 옮긴 것이다.
const CSS_DATA_PROPS = ['variant', 'shape', 'size', 'orientation']
// shortcut: CSS 클래스와 props 타입을 명시 목록으로 잇는다. 새 컴포넌트 클래스가 위 data 속성 선택자를 쓰면 이 목록에 추가한다.
const CSS_DATA_CLASSES = new Map([
  // IconButton도 `canon-button` 요소를 렌더링하므로 두 타입이 같은 규칙을 쓴다.
  ['canon-button', ['ButtonProps', 'IconButtonProps', 'ToggleButtonProps']],
  ['canon-icon-button', ['IconButtonProps']],
  ['canon-select-trigger', ['SelectProps']],
  ['canon-text-field-input', ['TextFieldProps']],
  ['canon-text-area-input', ['TextAreaProps']],
  ['canon-number-field-group', ['NumberFieldProps']],
  ['canon-radio-group', ['RadioGroupProps']],
  // ToggleButton은 `canon-button` 요소에 고정값 `data-variant="secondary"`를 쓴다. 이 값은 Button의 variant다.
  ['canon-toggle-button', ['ButtonProps']],
  ['canon-segmented-control', ['SegmentedControlProps']],
  ['canon-tabs', ['TabsProps']],
  ['canon-badge', ['BadgeProps']],
  ['canon-spinner', ['SpinnerProps']],
  ['canon-divider', ['DividerProps']],
  ['canon-card', ['CardProps']],
  ['canon-avatar', ['AvatarProps']],
  ['canon-skeleton', ['SkeletonProps']],
  ['canon-tag', ['TagProps']],
  ['canon-toolbar', ['ToolbarProps']],
  ['canon-thumbnail', ['ThumbnailProps']],
  ['canon-text', ['TextProps']],
  ['canon-heading', ['HeadingProps']],
])

// 선택자에서 data 속성을 소유하는 클래스를 찾는다. 속성 바로 앞의 compound 선택자, 곧 괄호 밖에서 공백·결합자·쉼표 없이
// 이어진 부분의 가장 가까운 `.canon-*` 클래스다. `.canon-x:is([data-a="b"])`처럼 `:is()`, `:where()` 안의 속성도 바깥 클래스에 속한다.
// 이 규칙으로 정할 수 없으면 null이고, 호출자는 "규칙 없음" 대신 파싱 불가 오류를 낸다.
function dataAttributeOwner(selector) {
  const candidate = [...selector.matchAll(/\.(canon-[\w-]+)/g)].at(-1)
  if (!candidate) return null
  let depth = 0
  for (const char of selector.slice(candidate.index + candidate[0].length)) {
    if (char === '(') depth += 1
    else if (char === ')') depth -= 1
    else if (depth <= 0 && /[\s,>+~]/.test(char)) return null
  }
  return candidate[1]
}

// styles.css와 그 파일이 `@import "./…"`로 읽는 파일을 적용 순서대로 이어 붙이고 주석을 지운다.
// shortcut: 상대 경로 문자열 `@import`만 따라간다. `url()` 형식과 media 조건은 읽지 않는다.
async function readReactStyles(root, file = REACT_STYLES_PATH) {
  const source = (await readFile(path.join(root, file), 'utf8')).replace(/\/\*[\s\S]*?\*\//g, '')
  const parts = []
  for (const line of source.split('\n')) {
    const imported = line.match(/^\s*@import\s+["'](\.{1,2}\/[^"']+)["']\s*;\s*$/)
    parts.push(imported ? await readReactStyles(root, path.posix.join(path.posix.dirname(file), imported[1])) : line)
  }
  return parts.join('\n')
}

// CSS data 선택자 값과 TS literal union이 양방향으로 같아야 한다.
// 예외: 컴포넌트의 기본값은 기본 스타일로 그릴 수 있으므로 `[data-<prop>="<기본값>"]` 규칙이 없어도 된다(IconButton `shape="square"`).
async function validateCssDataValues(root, checker, propTypes, componentDefaults, errors) {
  let css
  try {
    css = await readReactStyles(root)
  } catch {
    return
  }

  const ruled = new Map()
  // 값은 큰따옴표, 작은따옴표, 따옴표 없는 형식을 모두 읽는다.
  for (const match of css.matchAll(/\[data-([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\]\s"']+))\s*\]/g)) {
    const [attributeText, prop] = match
    const value = match[2] ?? match[3] ?? match[4]
    if (!CSS_DATA_PROPS.includes(prop)) continue
    const selectorStart = Math.max(...['{', '}', ';'].map((char) => css.lastIndexOf(char, match.index))) + 1
    const selector = css.slice(selectorStart, match.index)
    const owner = dataAttributeOwner(selector)
    if (!owner) {
      errors.push(`${REACT_STYLES_PATH}: cannot find the .canon-* class that owns ${attributeText} in selector "${`${selector}${attributeText}`.trim()}"`)
      continue
    }
    const typeNames = CSS_DATA_CLASSES.get(owner)
    if (!typeNames) {
      errors.push(`${REACT_STYLES_PATH}: .${owner}[data-${prop}] has no props type in CSS_DATA_CLASSES`)
      continue
    }
    const allowed = typeNames.flatMap((typeName) => literalUnion(checker, propTypes.get(typeName), prop) ?? [])
    if (!allowed.includes(value)) {
      errors.push(`${REACT_STYLES_PATH}: .${owner}[data-${prop}="${value}"] is not a ${typeNames.join(' or ')} ${prop} value`)
    }
    for (const typeName of typeNames) ruled.set(`${typeName}.${prop}=${value}`, true)
  }

  const defaultsByType = new Map([...componentDefaults.values()].map(({ propsType, defaults }) => [propsType, defaults]))
  const mappedTypes = new Set([...CSS_DATA_CLASSES.values()].flat())
  for (const [typeName, type] of propTypes) {
    for (const prop of CSS_DATA_PROPS) {
      const values = literalUnion(checker, type, prop)
      if (!values) continue
      if (!mappedTypes.has(typeName)) {
        errors.push(`${REACT_STYLES_PATH}: ${typeName}.${prop} has no CSS class in CSS_DATA_CLASSES`)
        continue
      }
      const defaultValue = defaultsByType.get(typeName)?.get(prop)
      for (const value of values) {
        if (ruled.has(`${typeName}.${prop}=${value}`) || value === String(defaultValue)) continue
        errors.push(`${REACT_STYLES_PATH}: ${typeName}.${prop} value '${value}' has no [data-${prop}="${value}"] rule and is not the default`)
      }
    }
  }
}

const TOKENS_BUILD_PATH = 'packages/tokens/scripts/build.js'
const TOKENS_SOURCE_DIR = 'packages/tokens/tokens'
// tokens 빌드가 만들지 않지만 styles.css가 읽는 runtime 변수다. React Aria가 요소의 style에 직접 설정한다.
const CSS_RUNTIME_VARIABLES = new Set(['--trigger-width', '--visual-viewport-height', '--disclosure-panel-height'])
// tokens 빌드가 `dist/css/variables.css`에 쓰는 변수 이름을 dist 없이 계산한다.
// 이름 규칙은 build.js가 export하는 `cssPath`와 `toKebab`을 쓰고, typography 합성 token은 build.js처럼 속성마다 변수를 만든다.
async function readTokenVariables(root) {
  const { cssPath, toKebab } = await import(pathToFileURL(path.join(root, TOKENS_BUILD_PATH)).href)
  const names = new Set()
  const walk = (node, tokenPath) => {
    if (node === null || typeof node !== 'object') return
    if ('$value' in node) {
      const base = cssPath(tokenPath)
      if (tokenPath[0] === 'typography' && node.$value !== null && typeof node.$value === 'object') {
        for (const property of Object.keys(node.$value)) names.add(`--${[...base, toKebab(property)].join('-')}`)
      } else {
        names.add(`--${base.join('-')}`)
      }
      return
    }
    for (const [key, child] of Object.entries(node)) if (!key.startsWith('$')) walk(child, [...tokenPath, key])
  }
  for (const file of (await readdir(path.join(root, TOKENS_SOURCE_DIR))).filter((name) => name.endsWith('.json')).sort()) {
    walk(JSON.parse(await readFile(path.join(root, TOKENS_SOURCE_DIR, file), 'utf8')), [])
  }
  return names
}

// styles.css의 `var(--이름)`은 tokens 빌드 변수, 이 파일이 선언한 지역 변수(`--canon-button-solid` 등), CSS_RUNTIME_VARIABLES 중 하나여야 한다.
async function validateCssTokenVariables(root, errors) {
  let css
  try {
    css = await readReactStyles(root)
    await stat(path.join(root, TOKENS_BUILD_PATH))
  } catch {
    return
  }
  const tokens = await readTokenVariables(root)
  const declared = new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map((match) => match[1]))
  const reported = new Set()
  for (const [, name] of css.matchAll(/var\(\s*(--[\w-]+)/g)) {
    if (tokens.has(name) || declared.has(name) || CSS_RUNTIME_VARIABLES.has(name) || reported.has(name)) continue
    reported.add(name)
    errors.push(`${REACT_STYLES_PATH}: var(${name}) is not a ${TOKENS_SOURCE_DIR} CSS variable, a variable declared in this file, or a CSS_RUNTIME_VARIABLES entry`)
  }
}

const PLAYGROUND_DIR = 'apps/docs/lib'
const toPascalCase = (name) => name.split('-').map((part) => part[0].toUpperCase() + part.slice(1)).join('')
// 두 값 목록을 집합으로 비교한다. 중복과 순서는 따지지 않는다.
const sameValues = (left, right) => {
  // 숫자 literal union은 문자열로 읽으므로 양쪽을 문자열로 맞춘다.
  const [a, b] = [new Set(left.map(String)), new Set(right.map(String))]
  return a.size === b.size && [...a].every((value) => b.has(value))
}

// playground 모델이 컴포넌트에 넘기는 props는 public Props의 부분집합이고, literal union prop의 값은 union 안에 있어야 한다.
// `<name>PlaygroundOptions`를 export하는 playground는 `{ [state.component 값]: { [prop]: 허용 값[] } }` 구조다.
// 허용 값 집합은 그 prop의 union과 같아야 하고, 그 컴포넌트로 연 모델의 값은 컴포넌트 기본값과 같아야 한다.
// shortcut: 여러 컴포넌트의 예시를 묶은 playground는 상태와 모델 쌍이 없어 prop 값을 검사하지 않는다.
// 이 파일들의 prop 값까지 검사하려면 모델 형식을 맞추고 목록에서 뺀다. 새 playground는 쌍을 export하거나 여기에 추가한다.
const GROUPED_PLAYGROUNDS = new Set([
  'choice-playground.mjs',
  'content-navigation-playground.mjs',
  'dialog-playground.mjs',
  'feedback-playground.mjs',
  'field-playground.mjs',
  'form-controls-playground.mjs',
  'menu-playground.mjs',
  'popover-playground.mjs',
  'primitives-playground.mjs',
  'selection-steps-playground.mjs',
  'tooltip-playground.mjs',
  'typography-status-playground.mjs',
])

async function validatePlaygrounds(root, checker, propTypes, componentDefaults, errors) {
  let files
  try {
    files = (await readdir(path.join(root, PLAYGROUND_DIR))).filter((file) => file.endsWith('-playground.mjs')).sort()
  } catch {
    return
  }

  for (const file of files) {
    const relative = `${PLAYGROUND_DIR}/${file}`
    const exports = await import(pathToFileURL(path.join(root, relative)).href)
    const exportNamed = (pattern) => Object.entries(exports).find(([name]) => pattern.test(name))
    const getModel = exportNamed(/^get\w+PlaygroundModel$/)?.[1]
    const initial = exportNamed(/^initial\w+PlaygroundState$/)?.[1]
    if (GROUPED_PLAYGROUNDS.has(file)) continue
    if (typeof getModel !== 'function' || !initial) {
      errors.push(`${relative}: missing get<Name>PlaygroundModel or initial<Name>PlaygroundState export`)
      continue
    }

    const inspect = (state, label) => {
      const model = getModel(state)
      const component = model.component ?? toPascalCase(file.replace(/-playground\.mjs$/, ''))
      const propsKey = Object.keys(model).find((key) => key.endsWith('Props') && model[key] && typeof model[key] === 'object')
      const typeName = `${component}Props`
      const type = propTypes.get(typeName)
      if (!type || !propsKey) {
        errors.push(`${relative}: ${label} model has no ${propsKey ? typeName : '<name>Props object'} to check`)
        return null
      }
      const componentProps = model[propsKey]
      for (const [prop, value] of Object.entries(componentProps)) {
        if (!checker.getPropertyOfType(type, prop)) {
          errors.push(`${relative}: ${component} playground passes ${prop}, which is not a ${typeName} prop`)
          continue
        }
        const values = literalUnion(checker, type, prop)
        if (values && value !== undefined && !values.includes(String(value))) {
          errors.push(`${relative}: ${component} playground passes ${prop} '${value}' outside ${typeName}.${prop} (${formatValues(values)})`)
        }
      }
      return { component, typeName, type, componentProps }
    }

    const [optionsName, options] = exportNamed(/^\w+PlaygroundOptions$/) ?? []
    if (!options) {
      inspect(initial, 'initial')
      continue
    }
    for (const [group, groupOptions] of Object.entries(options)) {
      const inspected = inspect({ ...initial, component: group }, `${optionsName}.${group}`)
      if (!inspected) continue
      const { component, typeName, type, componentProps } = inspected
      const defaults = componentDefaults.get(component)?.defaults ?? new Map()
      const checkedProps = Object.keys(groupOptions)
      for (const [prop, values] of Object.entries(groupOptions)) {
        const union = literalUnion(checker, type, prop)
        if (!union || !sameValues(values, union)) {
          errors.push(`${relative}: ${optionsName}.${group}.${prop} (${formatValues(values)}) differs from ${typeName}.${prop} (${union ? formatValues(union) : 'not a string literal union'})`)
        }
      }
      for (const prop of checkedProps) {
        if (defaults.has(prop) && componentProps[prop] !== defaults.get(prop)) {
          errors.push(`${relative}: ${component} playground opens with ${prop} '${componentProps[prop]}' but ${component} defaults to '${defaults.get(prop)}'`)
        }
      }
    }
  }
}

// 문서 예시 검사에서 제외하는 경로다. 결정 기록은 결정 당시의 제안 값을 그대로 보존한다.
const DOC_EXAMPLE_EXCLUDED_PREFIXES = ['docs/decisions/']
// union 밖이지만 쓰지 말라는 예시로 인용하는 값이다. `<문서>:<Props>.<prop>="<값>"` 형식이다.
const DOC_EXAMPLE_ALLOWED = new Set([])

// fenced code block이다. 들여쓴 fence, `~~~`, 네 개 이상의 backtick을 읽고, 닫는 fence는 같은 문자로 여는 fence 이상 길어야 한다.
// 닫히지 않은 fence는 문서 끝까지다. 세 번째 group이 본문이다.
const FENCE = /^[ \t]*((`|~)\2{2,})[^\n]*\n([\s\S]*?)(?:^[ \t]*\1\2*[ \t]*$|(?![\s\S]))/gm

async function markdownFiles(root, directory) {
  const files = []
  let entries
  try {
    entries = await readdir(path.join(root, directory), { withFileTypes: true })
  } catch {
    return files
  }
  for (const entry of entries.sort((left, right) => left.name.localeCompare(right.name))) {
    const relative = `${directory}/${entry.name}`
    if (entry.isDirectory()) files.push(...(await markdownFiles(root, relative)))
    else if (entry.name.endsWith('.md')) files.push(relative)
  }
  return files
}

// JSX 시작 태그 `<Name ...>`의 이름과 `prop="값"`, `prop='값'` 속성을 읽는다. 문자열 literal 하나뿐인 식 `prop={"값"}`, `prop={'값'}`도 읽는다.
// 그 밖의 `{...}` 안 내용(중첩 태그 포함)은 이 태그의 속성으로 읽지 않는다.
function jsxAttributes(code) {
  const tags = []
  for (const match of code.matchAll(/<([A-Z][A-Za-z0-9]*)\b/g)) {
    let depth = 0
    let quote = null
    let text = ''
    let expression = ''
    for (let index = match.index + match[0].length; index < code.length; index += 1) {
      const char = code[index]
      if (quote) {
        if (char === quote) quote = null
      } else if (char === '"' || char === "'") {
        quote = char
      } else if (char === '{') {
        depth += 1
        if (depth === 1) {
          expression = ''
          continue
        }
      } else if (char === '}') {
        depth -= 1
        if (depth === 0) {
          const literal = expression.match(/^\s*(["'])([^"']*)\1\s*$/)
          text += literal ? `"${literal[2]}"` : '{}'
          continue
        }
      } else if (char === '>' && depth === 0) {
        break
      }
      if (depth === 0) text += char
      else expression += char
    }
    tags.push([match[1], [...text.matchAll(/(?:^|\s)([A-Za-z][\w-]*)=(?:"([^"]*)"|'([^']*)')/g)].map((attribute) => [attribute[1], attribute[2] ?? attribute[3]])])
  }
  return tags
}

// 문서와 JSDoc 코드 예시의 `prop="값"`이 public literal union 안에 있어야 한다. 옛 값이 문서에 남는 것을 막는다.
// 대상은 `DESIGN.md`, `docs/**/*.md`(DOC_EXAMPLE_EXCLUDED_PREFIXES 제외), 공개 컴포넌트 JSDoc(배포 .d.ts로 나간다)이다.
// JSX 태그는 태그 이름의 Props로 대조한다. inline code 전체가 `` `prop="값"` ``이면 그 문서의 컴포넌트 Props로 대조한다.
// 문서의 컴포넌트는 coverage matrix가 그 문서에 잇는 컴포넌트이고, JSDoc은 그 컴포넌트 자신이다.
// 같은 문장에 그 밖의 Canon 공개 컴포넌트 이름이 있으면 다른 컴포넌트 이야기이므로 inline 값은 대조하지 않는다.
// 객체 형태 `{ variant: "quiet" }`는 대조하지 않는다. playground 모델, style 객체처럼 어느 컴포넌트의 props인지 정할 수 없는 객체가 많아 오탐이 크다.
async function validateDocExamples(root, checker, propTypes, componentsSource, componentSymbols, componentDefaults, errors) {
  const docTypes = new Map()
  for (const match of componentsSource.matchAll(/^\|\s*\[[^\]]+\]\(\.\/([^)]+)\)\s*\|\s*`([^`]+Props)`/gm)) {
    const doc = `docs/components/${match[1]}`
    docTypes.set(doc, [...(docTypes.get(doc) ?? []), match[2]])
  }
  const knownComponents = new Set(componentSymbols.map(([name]) => name))

  const check = (file, typeNames, prop, value) => {
    const checked = typeNames.filter((typeName) => literalUnion(checker, propTypes.get(typeName), prop))
    if (!checked.length) return
    if (checked.some((typeName) => literalUnion(checker, propTypes.get(typeName), prop).includes(value))) return
    if (checked.some((typeName) => DOC_EXAMPLE_ALLOWED.has(`${file}:${typeName}.${prop}="${value}"`))) return
    const values = [...new Set(checked.flatMap((typeName) => literalUnion(checker, propTypes.get(typeName), prop)))]
    errors.push(`${file}: example ${prop}="${value}" is not a ${checked.join(' or ')} ${prop} value (${formatValues(values)})`)
  }

  const scan = (file, source, typeNames) => {
    const prose = source.replace(FENCE, '')
    const codes = [...[...source.matchAll(FENCE)].map((match) => match[3]), ...[...prose.matchAll(/`([^`\n]+)`/g)].map((match) => match[1])]
    for (const code of codes) {
      for (const [component, attributes] of jsxAttributes(code)) {
        const typeName = `${component}Props`
        if (!propTypes.has(typeName)) continue
        for (const [prop, value] of attributes) check(file, [typeName], prop, value)
      }
    }
    if (!typeNames.length) return
    const own = new Set(typeNames.map((typeName) => typeName.replace(/Props$/, '')))
    // shortcut: 문장은 한 줄 안에서 `.` 뒤 공백으로 나눈다.
    for (const line of prose.split('\n')) {
      for (const sentence of line.split(/(?<=\.)\s+/)) {
        const others = [...sentence.matchAll(/\b([A-Z][A-Za-z]+)\b/g)].some(([, name]) => knownComponents.has(name) && !own.has(name))
        if (others) continue
        for (const [, prop, double, single] of sentence.matchAll(/`([A-Za-z][\w-]*)=(?:"([^"`]*)"|'([^'`]*)')`/g)) check(file, typeNames, prop, double ?? single)
      }
    }
  }

  for (const file of ['DESIGN.md', ...(await markdownFiles(root, 'docs'))]) {
    if (DOC_EXAMPLE_EXCLUDED_PREFIXES.some((prefix) => file.startsWith(prefix))) continue
    let source
    try {
      source = await readFile(path.join(root, file), 'utf8')
    } catch {
      continue
    }
    scan(file, source, docTypes.get(file) ?? [])
  }

  for (const [component, target] of componentSymbols) {
    const declaration = target.declarations.find((node) => ts.isFunctionDeclaration(node))
    const documentation = ts.displayPartsToString(target.getDocumentationComment(checker))
    if (!declaration || !documentation) continue
    const propsType = componentDefaults.get(component)?.propsType
    scan(displayPath(root, declaration.getSourceFile().fileName), documentation, propsType && propTypes.has(propsType) ? [propsType] : [])
  }
}


// docs 사이트(`apps/docs/components/MarkdownPage.jsx`)는 remark-gfm만 쓰고 heading id를 만들지 않으므로 `#` 앵커는 이동하지 않는다.
async function validateAnchorLinks(root, errors) {
  const files = ['DESIGN.md', ...(await markdownFiles(root, 'docs'))]
  for (const file of files) {
    let source
    try {
      source = await readFile(path.join(root, file), 'utf8')
    } catch {
      continue
    }
    const prose = source.replace(FENCE, '').replace(/`[^`\n]*`/g, '')
    // shortcut: inline 링크만 읽는다. reference-style 링크를 쓰면 Markdown parser로 바꾼다.
    for (const match of prose.matchAll(/!?\[[^\]]*\]\(\s*(?:<([^>]+)>|([^\s)]+))/g)) {
      const link = match[1] ?? match[2]
      if (/^[A-Za-z][A-Za-z\d+.-]*:/.test(link) || !link.includes('#')) continue
      // 문서 안(`#…`)이나 다른 Markdown 문서(`./x.md#…`)로 가는 앵커만 docs 사이트의 heading 이동이다. 코드 파일의 행 앵커 같은 다른 대상은 읽지 않는다.
      const target = link.slice(0, link.indexOf('#'))
      if (target && !/\.md$/.test(target)) continue
      errors.push(`${file}: anchor link ${link} does not move to a heading because the docs site renders Markdown with remark-gfm only and generates no heading ids; link the document without #`)
    }
  }
}

async function validatePropertyCoverage(root, errors) {
  const indexPath = path.join(root, 'packages/react/src/index.ts')
  const componentsPath = path.join(root, 'docs/components/README.md')
  let componentsSource
  try {
    await stat(indexPath)
    componentsSource = await readFile(componentsPath, 'utf8')
  } catch {
    return
  }

  const sourceFiles = ts.sys.readDirectory(path.dirname(indexPath), ['.ts', '.tsx'])
  const program = ts.createProgram(sourceFiles, {
    jsx: ts.JsxEmit.ReactJSX,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    noEmit: true,
    skipLibCheck: true,
    target: ts.ScriptTarget.ESNext,
  })
  const checker = program.getTypeChecker()
  const index = program.getSourceFile(indexPath)
  const module = index && checker.getSymbolAtLocation(index)
  if (!module) {
    errors.push('packages/react/src/index.ts: cannot read public exports')
    return
  }

  const documented = new Map()
  const rowPattern = /^\|[^\n|]+\|\s*`([^`]+Props)`\s*\|([^\n|]+)\|/gm
  for (const match of componentsSource.matchAll(rowPattern)) {
    documented.set(match[1], [...match[2].matchAll(/`([^`]+)`/g)].map((prop) => prop[1]).sort())
  }

  const publicPropTypes = checker
    .getExportsOfModule(module)
    .filter((symbol) => symbol.name.endsWith('Props'))
    .map((symbol) => [symbol.name, checker.getDeclaredTypeOfSymbol(symbol)])
  const publicProps = publicPropTypes.map(([name, type]) => [
    name,
    checker.getPropertiesOfType(type).map((prop) => prop.name).sort(),
  ])

  const propertiesSource = await readFile(path.join(root, 'docs/foundations/properties.md'), 'utf8').catch(() => '')
  const contractNames = readContractNames(propertiesSource.replace(/\r\n/g, '\n'), errors)

  for (const [typeName, props] of publicProps) {
    if (contractNames) {
      for (const prop of props.filter((name) => !contractNames.has(name))) {
        errors.push(`docs/foundations/properties.md: ${typeName}.${prop} has no Shared contract or React translation entry`)
      }
    }
    const documentedProps = documented.get(typeName)
    if (!documentedProps) {
      errors.push(`docs/components/README.md: missing ${typeName} coverage`)
      continue
    }
    const missing = props.filter((prop) => !documentedProps.includes(prop))
    const extra = documentedProps.filter((prop) => !props.includes(prop))
    if (missing.length || extra.length) {
      const details = [
        missing.length && `missing: ${missing.join(', ')}`,
        extra.length && `undocumented: ${extra.join(', ')}`,
      ].filter(Boolean).join('; ')
      errors.push(`docs/components/README.md: ${typeName} property coverage mismatch (${details})`)
    }
    documented.delete(typeName)
  }

  for (const typeName of documented.keys()) {
    errors.push(`docs/components/README.md: ${typeName} is not a public @canon/react props export`)
  }

  const matrix = componentsSource.match(/## Implementation coverage matrix([\s\S]*?)(?=\n## |$)/)?.[1] ?? ''
  // First cell of each matrix row names the components, with or without a link to their doc.
  const documentedComponents = new Set(
    [...matrix.matchAll(/^\|([^|\n]+)\|([^|\n]*)\|/gm)]
      .filter((match) => match[2].trim() !== '-') // planned rows are not exports yet
      .map((match) => match[1].replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').trim())
      .filter((cell) => cell && !/^-+$/.test(cell) && cell !== 'Component')
      .flatMap((cell) => cell.split(',').map((name) => name.trim())),
  )
  const componentSymbols = checker
    .getExportsOfModule(module)
    .map((symbol) => [symbol.name, symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol])
    .filter(([name, target]) => /^[A-Z]/.test(name) &&
      target.declarations?.some((declaration) => ts.isFunctionDeclaration(declaration)))
  const publicComponents = componentSymbols.map(([name]) => name)

  for (const [component, target] of componentSymbols) {
    const documentation = ts.displayPartsToString(target.getDocumentationComment(checker))
    if (!documentation.trim()) {
      errors.push(`packages/react/src/index.ts: public component ${component} has no JSDoc`)
      continue
    }
    // 에이전트가 배포된 .d.ts에서 읽는 선택 기준이다. 문서가 있는 컴포넌트는 그 문서의 `## 선택`에서
    // 생성하는 영역 표식이 있어야 한다. 문서가 없는 컴포넌트는 요약과 제약만 둔다.
    // 영역 내용의 최신성은 `node scripts/docs/sync-comments.mjs --check`가 검사한다.
    const docPath = selectionDocPath(component)
    if (!(await isFile(path.join(root, docPath)))) continue
    const lines = documentation.split('\n').map((line) => line.trim())
    const marked =
      lines.some((line) => line.startsWith(SELECTION_START_PREFIX) && line.endsWith('-->')) &&
      lines.includes(SELECTION_END)
    if (!marked) {
      errors.push(`packages/react/src/index.ts: public component ${component} JSDoc is missing the ${SELECTION_START_PREFIX}${docPath} --> selection region`)
    }
  }

  for (const component of publicComponents) {
    if (!documentedComponents.delete(component)) {
      errors.push(`docs/components/README.md: missing public component ${component} coverage`)
    }
  }
  for (const component of documentedComponents) {
    errors.push(`docs/components/README.md: ${component} is not a public @canon/react component export`)
  }

  const propTypes = new Map(publicPropTypes)
  const componentDefaults = readComponentDefaults(componentSymbols)
  await validateCssDataValues(root, checker, propTypes, componentDefaults, errors)
  await validatePlaygrounds(root, checker, propTypes, componentDefaults, errors)
  await validateDocExamples(root, checker, propTypes, componentsSource, componentSymbols, componentDefaults, errors)
}

// 커밋하면 안 되는 로컬 절대 경로다. 사용자 홈, macOS 임시 디렉터리, 홈의 인증서 디렉터리를 가리키는 경로는 다른 checkout에서
// 동작하지 않고, public 저장소에 실행 환경 정보를 드러낸다. 이 파일 자체가 걸리지 않게 인증서 디렉터리 이름은 `\x2E`로, `folders`는 group으로 쓴다.
const LOCAL_PATH_PATTERN = new RegExp(String.raw`(?<![\w.-])/Users/[\w.-]+/|(?<![\w.-])/home/[\w.-]+/|/private/(?:var|tmp)/[\w.-]|/var/(?:folders)/|~/\x2Ecerts\b`, 'g')
const LOCAL_PATH_EXTENSIONS = new Set(['.md', '.mjs', '.js', '.cjs', '.ts', '.tsx', '.jsx', '.json', '.yml', '.yaml', '.py', '.txt', '.css', '.html', '.swift', '.kt', '.kts', '.diff'])
// 의도된 예외다. 검사기 테스트는 실패 fixture에 로컬 경로를 일부러 쓴다.
const LOCAL_PATH_ALLOWED = new Set(['scripts/docs/validate.test.mjs'])

// git이 추적하는 파일 목록이다. git 저장소가 아니면(테스트 fixture, 복사본) null이다.
function trackedFiles(root) {
  try {
    const output = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
    return output.split('\0').filter(Boolean)
  } catch {
    return null
  }
}

// git이 없을 때 쓰는 대체 목록이다. SKIPPED_SEGMENTS 디렉터리와 symlink는 따라가지 않는다.
async function walkFiles(root, relative = '') {
  const files = []
  let entries
  try {
    entries = await readdir(path.join(root, relative), { withFileTypes: true })
  } catch {
    return files
  }
  for (const entry of entries.sort((left, right) => left.name.localeCompare(right.name))) {
    const child = relative ? `${relative}/${entry.name}` : entry.name
    if (entry.isDirectory() && !SKIPPED_SEGMENTS.has(entry.name)) files.push(...(await walkFiles(root, child)))
    else if (entry.isFile()) files.push(child)
  }
  return files
}

// URL 안의 경로(`https://example.com/home/docs/`)는 로컬 경로가 아니다. 공백이나 따옴표로 끊은 토큰에 `://`가 있으면 건너뛴다.
function insideUrl(line, index) {
  const start = Math.max(...[' ', '\t', '"', "'", '`', '(', '<'].map((char) => line.lastIndexOf(char, index - 1))) + 1
  return line.slice(start, index).includes('://')
}

// 검사 대상(`scripts/docs/inputs.mjs`의 isCheckedPath)인 텍스트 파일에서 로컬 절대 경로를 찾는다.
// git 저장소면 `git ls-files -z`가 돌려준 추적 파일만, 아니면 디렉터리 walk 결과를 읽는다.
async function validateLocalPaths(root, errors) {
  const candidates = trackedFiles(root) ?? (await walkFiles(root))
  for (const file of candidates) {
    if (!isCheckedPath(file) || !LOCAL_PATH_EXTENSIONS.has(path.extname(file)) || LOCAL_PATH_ALLOWED.has(file)) continue
    let source
    try {
      source = await readFile(path.join(root, file), 'utf8')
    } catch {
      continue
    }
    source.split('\n').forEach((line, index) => {
      for (const match of line.matchAll(LOCAL_PATH_PATTERN)) {
        if (insideUrl(line, match.index)) continue
        errors.push(`${file}:${index + 1}: local absolute path ${match[0]} must not be committed; use a repository-relative path or an environment variable`)
      }
    })
  }
}

export async function validateDocs(root) {
  const errors = []
  await validateRouteLinks(root, errors)
  await validateDecisions(root, errors)
  await validateDocsApp(root, errors)
  await validateRuntimeStatus(root, errors)
  await validateAnchorLinks(root, errors)
  await validateCssTokenVariables(root, errors)
  await validateLocalPaths(root, errors)
  await validatePropertyCoverage(root, errors)
  return errors
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const errors = await validateDocs(process.cwd())
  if (errors.length) {
    console.error(`Docs validation failed:\n${errors.map((error) => `- ${error}`).join('\n')}`)
    process.exitCode = 1
  } else {
    console.log('Docs validation passed')
  }
}
