// 시안 방향 파일이 Canon 안에서만 그려졌는지 정적으로 검사한다.
// 값이 변수나 함수 호출로 만들어지면 읽지 못한다. 그 부분은 캡처를 눈으로 확인한다.
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

/** 이 앱의 패키지 이름이다. 바깥 폴더의 시안은 `@canon/drafts/src/kit`, `@canon/drafts/parts/<이름>`처럼 가져온다. */
export const SELF = '@canon/drafts'
const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const ALLOWED_PACKAGES = new Set(['react', '@canon/react', '@phosphor-icons/react'])
const RAW_CONTROLS = new Set(['a', 'button', 'input', 'select', 'textarea', 'dialog', 'details', 'summary'])
const CONTROL_ROLES = /^(button|link|checkbox|radio|switch|tab|menuitem|option|combobox|textbox|slider)$/
const COLOR = /^(color|background|backgroundColor|backgroundImage|border(Top|Right|Bottom|Left|Block|Inline)?(Start|End)?(Color)?|outline|outlineColor|fill|stroke|boxShadow|textShadow|textDecorationColor|caretColor|accentColor|WebkitTextFillColor)$/
const METRIC_TOKENS = [
  [/^((padding|margin)([A-Z]\w*)?|gap|rowGap|columnGap|outlineOffset)$/, /^--spacing-/],
  [/^border\w*Radius$/, /^--radius-/],
  [/^(border\w*|outline)Width$/, /^--border-width-/],
  [/^(fontSize|fontWeight|fontFamily|lineHeight|letterSpacing)$/, /^--typography-/],
]
const COLOR_TOKENS = /^--(semantic|shadow|border-width)-/
const COLOR_WORDS = new Set(['solid', 'dashed', 'dotted', 'none', 'transparent', 'currentcolor', 'inherit', 'inset', '0'])
const METRIC_WORDS = new Set(['auto', '0', 'inherit'])

export function tokenNames(cssFile) {
  return new Set([...readFileSync(cssFile, 'utf8').matchAll(/^\s*(--[a-z0-9-]+)\s*:/gm)].map((match) => match[1]))
}

// 조건식의 조건과 함수 인자는 값이 아니므로 건너뛰고, 실제 값이 될 literal만 모은다.
function valueLiterals(node) {
  if (ts.isStringLiteralLike(node)) return [{ node, value: node.text }]
  if (ts.isNumericLiteral(node)) return [{ node, value: Number(node.text) }]
  if (ts.isPrefixUnaryExpression(node)) return valueLiterals(node.operand)
  if (ts.isTemplateExpression(node)) return [{ node, value: [node.head.text, ...node.templateSpans.map((span) => span.literal.text)].join(' ') }]
  if (ts.isConditionalExpression(node)) return [...valueLiterals(node.whenTrue), ...valueLiterals(node.whenFalse)]
  if (ts.isBinaryExpression(node)) {
    const operator = node.operatorToken.kind
    if (operator === ts.SyntaxKind.AmpersandAmpersandToken) return valueLiterals(node.right)
    if (operator === ts.SyntaxKind.BarBarToken || operator === ts.SyntaxKind.QuestionQuestionToken || operator === ts.SyntaxKind.PlusToken) {
      return [...valueLiterals(node.left), ...valueLiterals(node.right)]
    }
    return []
  }
  if (ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isJsxExpression(node)) return node.expression ? valueLiterals(node.expression) : []
  return []
}

// `part`이면 부품 후보다. 후보 자체가 Canon에 없는 부품이므로 컨트롤을 직접 만들 수 있고, 값은 똑같이 토큰이어야 한다.
export function checkSource(file, source, tokens, part = false) {
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const errors = []
  const gaps = []
  const imports = []
  const report = (node, message) => {
    const { line } = tree.getLineAndCharacterOfPosition(node.getStart(tree))
    errors.push(`${file}:${line + 1} ${message}`)
  }

  const checkValue = (name, initializer) => {
    if (name === 'font') return report(initializer, 'font 대신 text(role)을 씁니다')
    if (name.startsWith('--')) return report(initializer, `${name}: 시안에서 CSS 변수를 새로 만들지 않습니다`)
    if (name === 'filter' && valueLiterals(initializer).some(({ value }) => /drop-shadow/.test(value))) {
      return report(initializer, 'filter의 drop-shadow 대신 boxShadow와 --shadow-* 토큰을 씁니다')
    }
    if (/^(transition|animation)/.test(name) && valueLiterals(initializer).some(({ value }) => value !== 'none')) {
      return report(initializer, `${name}: 길이와 곡선을 직접 적지 않고 kit의 transition(...)을 씁니다`)
    }
    const isColor = COLOR.test(name)
    const allowed = isColor ? COLOR_TOKENS : METRIC_TOKENS.find(([pattern]) => pattern.test(name))?.[1]
    if (!allowed) return
    for (const { node, value } of valueLiterals(initializer)) {
      if (typeof value === 'number') {
        if (value !== 0) report(node, `${name}: 숫자 ${value} 대신 토큰 var(--…)를 씁니다`)
        continue
      }
      for (const [, token] of value.matchAll(/var\((--[a-z0-9-]+)\)/g)) {
        if (tokens.has(token) && !allowed.test(token)) report(node, `${name}에 맞지 않는 토큰 ${token}`)
      }
      let rest = value.replace(/var\(--[a-z0-9-]+\)/g, ' ').replace(/env\([a-z-]+\)/g, ' ')
      // calc 안에서는 토큰에 곱하는 단위 없는 수와 연산자만 허용한다.
      if (!isColor && /^\s*calc\(/.test(rest)) rest = rest.replace(/calc|[()*/+]|(?<![\w.#])-?\d*\.?\d+(?![\w.%])|\s-\s/g, ' ')
      const bad = rest.split(/[\s,]+/).filter((word) => word && !(isColor ? COLOR_WORDS : METRIC_WORDS).has(word.toLowerCase()))
      if (bad.length) report(node, `${name}: "${bad.join(' ')}" 대신 토큰 var(--…)를 씁니다`)
    }
  }

  // 제품 데이터의 `color` 같은 이름을 오해하지 않도록 style로 쓰이는 객체만 본다.
  const styleNames = new Set()
  const collect = (node) => {
    if (ts.isJsxAttribute(node) && node.name.getText(tree) === 'style' && node.initializer) {
      const names = (child) => {
        if (ts.isIdentifier(child)) styleNames.add(child.text)
        ts.forEachChild(child, names)
      }
      names(node.initializer)
    }
    ts.forEachChild(node, collect)
  }
  collect(tree)
  const isStyle = (node) => {
    for (let parent = node.parent; parent; parent = parent.parent) {
      if (ts.isJsxAttribute(parent)) return parent.name.getText(tree) === 'style'
      if ((ts.isVariableDeclaration(parent) || ts.isFunctionLike(parent)) && parent.type?.getText(tree).includes('CSSProperties')) return true
      if (ts.isSatisfiesExpression(parent) && parent.type.getText(tree).includes('CSSProperties')) return true
      if (ts.isVariableDeclaration(parent) && styleNames.has(parent.name.getText(tree))) return true
      if (ts.isFunctionDeclaration(parent) && parent.name && styleNames.has(parent.name.text)) return true
    }
    return false
  }

  const checkImport = (node, from) => {
    if (from.startsWith('.') || from.startsWith(`${SELF}/`)) imports.push(from)
    else if (!ALLOWED_PACKAGES.has(from) && !(part && from === 'react-aria-components')) report(node, `"${from}"은 시안에서 쓸 수 없습니다`)
  }

  const visit = (node, insideGap) => {
    if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) && node.expression.name.text === 'animate') {
      report(node, 'animate 대신 kit의 appear, step, play, repeat을 씁니다')
    }
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier) checkImport(node, node.moduleSpecifier.text)
    if (ts.isCallExpression(node) && (node.expression.kind === ts.SyntaxKind.ImportKeyword || node.expression.getText(tree) === 'require')) {
      report(node, '동적 import와 require는 시안에서 쓸 수 없습니다')
    }
    if (ts.isStringLiteralLike(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) {
      for (const [, name] of node.text.matchAll(/var\((--[a-z0-9-]+)\)/g)) {
        if (!tokens.has(name)) report(node, `없는 토큰 ${name}`)
        else if (/^--(color|brand|tint)-/.test(name)) report(node, `${name}은 원시 색입니다. --semantic-* 토큰을 씁니다`)
      }
    }
    if (ts.isPropertyAssignment(node) && isStyle(node)) checkValue(node.name.getText(tree).replace(/['"]/g, ''), node.initializer)
    if (ts.isJsxAttribute(node)) {
      const name = node.name.getText(tree)
      const tag = node.parent.parent.tagName.getText(tree)
      const isIcon = /Icon$/.test(tag) && tag !== 'Icon'
      if (name === 'className' || name === 'dangerouslySetInnerHTML') report(node, `${name} 대신 style과 토큰을 씁니다`)
      if (node.initializer && (isIcon || /^[a-z]/.test(tag)) && name !== 'style') checkValue(name, node.initializer)
      if (isIcon && name === 'size' && node.initializer) {
        for (const literal of valueLiterals(node.initializer)) {
          if (!/^var\(--icon-size-[a-z0-9-]+\)$/.test(literal.value)) report(literal.node, 'size: 아이콘 크기는 var(--icon-size-…)를 씁니다')
        }
      }
      if (/^[a-z]/.test(tag) && !insideGap) {
        const isControl = name === 'role' && node.initializer && valueLiterals(node.initializer).some(({ value }) => CONTROL_ROLES.test(value))
        if (isControl || name === 'onClick') report(node, `<${tag} ${name}>로 컨트롤을 만들지 않습니다. Canon 컴포넌트를 쓰거나 <Gap name="…">으로 감쌉니다`)
      }
    }
    let nowInside = insideGap
    if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) {
      const opening = ts.isJsxElement(node) ? node.openingElement : node
      const tag = opening.tagName.getText(tree)
      if (tag === 'style' || tag === 'script') report(opening, `<${tag}>는 시안에서 쓸 수 없습니다`)
      if (tag === 'Gap') {
        nowInside = true
        const name = opening.attributes.properties.find((attribute) => ts.isJsxAttribute(attribute) && attribute.name.getText(tree) === 'name')
        if (name?.initializer && ts.isStringLiteral(name.initializer)) gaps.push(name.initializer.text)
        else report(opening, 'Gap의 name은 문자열로 적습니다')
      } else if (RAW_CONTROLS.has(tag) && !insideGap) {
        report(opening, `<${tag}> 대신 Canon 컴포넌트를 씁니다. Canon에 없으면 <Gap name="…">으로 감쌉니다`)
      }
    }
    ts.forEachChild(node, (child) => visit(child, nowInside))
  }
  visit(tree, part)
  return { errors, gaps: [...new Set(gaps)], imports }
}

// 방향 파일과 그 파일이 가져오는 시안 파일을 모두 검사한다. `kitFile`은 도구의 일부라 검사하지 않는다.
export function checkDirection(file, tokens, { kitFile, partsDir }, seen = new Set()) {
  if (file === kitFile || seen.has(file)) return { errors: [], gaps: [] }
  seen.add(file)
  const name = path.relative(process.cwd(), file)
  const isPart = Boolean(partsDir) && file.startsWith(partsDir + path.sep)
  const { errors, gaps, imports } = checkSource(name, readFileSync(file, 'utf8'), tokens, isPart)
  if (isPart && path.basename(file) === 'index.tsx') {
    gaps.push(JSON.parse(readFileSync(path.join(path.dirname(file), 'part.json'), 'utf8')).name)
  }
  for (const from of imports) {
    if (isPart && from === './part.json') continue
    // `partsDir`가 있으면 그 폴더의 부모가 이 앱이다. 시험은 앱 폴더를 본뜬 fixture를 넘긴다.
    const base = from.startsWith(`${SELF}/`) ? path.join(partsDir ? path.dirname(partsDir) : APP, from.slice(SELF.length + 1)) : path.resolve(path.dirname(file), from)
    const target = [base, `${base}.tsx`, `${base}.ts`, path.join(base, 'index.tsx')].find((candidate) => /\.tsx?$/.test(candidate) && existsSync(candidate))
    if (!target) {
      errors.push(`${name}: "${from}"을 찾지 못했습니다. .ts와 .tsx 파일만 가져올 수 있습니다`)
      continue
    }
    const part = partsDir && target.startsWith(partsDir + path.sep) ? path.join(partsDir, path.relative(partsDir, target).split(path.sep)[0]) : ''
    if (part && !file.startsWith(part + path.sep) && !['index.tsx', 'props.ts'].includes(path.relative(part, target))) {
      errors.push(`${name}: "${from}" 대신 parts/${path.basename(part)}에서 가져옵니다. 후보를 직접 가져오면 고른 후보가 쓰이지 않습니다`)
    }
    const nested = checkDirection(target, tokens, { kitFile, partsDir }, seen)
    errors.push(...nested.errors)
    gaps.push(...nested.gaps)
  }
  return { errors, gaps: [...new Set(gaps)] }
}

// 실제 @canon/react 타입으로 prop 이름과 값을 검사한다.
// 바깥 폴더의 시안도 `@canon/drafts/...`와 패키지를 이 앱 안에서 가져온 것처럼 찾는다.
export function typeErrors(files, configFile) {
  const { config } = ts.readConfigFile(configFile, ts.sys.readFile)
  const { options } = ts.parseJsonConfigFileContent(config, ts.sys, path.dirname(configFile))
  const host = ts.createCompilerHost(options)
  host.getCurrentDirectory = () => APP
  const inside = path.join(APP, 'src', 'kit.tsx')
  host.resolveModuleNameLiterals = (literals, containingFile, redirect, compilerOptions, sourceFile) => literals.map((literal) => {
    const from = literal.text.startsWith(`${SELF}/`) ? path.join(APP, literal.text.slice(SELF.length + 1)) : literal.text
    const isPackage = !from.startsWith('.') && !path.isAbsolute(from)
    const outside = !containingFile.startsWith(APP + path.sep) && !containingFile.includes(`${path.sep}node_modules${path.sep}`)
    const origin = isPackage && outside ? inside : containingFile
    const mode = ts.getModeForUsageLocation(sourceFile, literal, compilerOptions)
    return ts.resolveModuleName(from, origin, compilerOptions, host, undefined, redirect, mode)
  })
  const program = ts.createProgram(files, options, host)
  return ts.getPreEmitDiagnostics(program).map((diagnostic) => {
    const message = ts.flattenDiagnosticMessageText(diagnostic.messageText, ' ')
    if (!diagnostic.file) return message
    const { line } = diagnostic.file.getLineAndCharacterOfPosition(diagnostic.start)
    return `${path.relative(process.cwd(), diagnostic.file.fileName)}:${line + 1} ${message}`
  })
}
