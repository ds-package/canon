import { promises as fs } from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { AXES, cssPath } from './build.js'

// 모바일 토큰 생성기다. 결정 기록은 docs/decisions/mobile-tokens.md이고, npm 배포본 buildTokens와 분리된 진입점이다.
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const REPO = path.resolve(ROOT, '../..')

// Maven groupId를 정하면 그 앞에 groupId를 붙인다(결정 16).
export const KOTLIN_PACKAGE = 'canon.tokens'
export const SWIFT_OUT_DIR = path.join(REPO, 'Sources/CanonTokens/Generated')
export const KOTLIN_OUT_DIR = path.join(
  REPO,
  'android/canon-tokens/src/generated/kotlin',
  ...KOTLIN_PACKAGE.split('.'),
)

// HIG Dynamic Type 표의 Large 기본 크기(pt)다(결정 15).
const TEXT_STYLES = [
  ['largeTitle', 34], ['title', 28], ['title2', 22], ['title3', 20], ['body', 17],
  ['callout', 16], ['subheadline', 15], ['footnote', 13], ['caption', 12], ['caption2', 11],
]

// Pretendard 1.3.9 static OTF의 굵기별 PostScript 이름 접미사다(결정 14).
const FONT_WEIGHTS = { 400: 'Regular', 500: 'Medium', 600: 'SemiBold', 700: 'Bold' }

const PUBLIC_GROUPS = {
  semantic: 'CanonColors',
  spacing: 'CanonSpacing',
  radius: 'CanonRadius',
  shadow: 'CanonShadow',
  typography: 'CanonTypography',
  control: 'CanonControl',
  icon: 'CanonIcon',
  border: 'CanonBorder',
}

// 컴포넌트 치수 그룹이다. spacing처럼 CSS px 값을 숫자 그대로 옮긴다(결정 4, 5).
const DIMENSION_GROUPS = [
  ['control', 'CanonControl', '컨트롤의 보이는 높이'],
  ['icon', 'CanonIcon', '아이콘 크기'],
  ['border', 'CanonBorder', '테두리 두께'],
]

const upperFirst = (text) => text[0].toUpperCase() + text.slice(1)

// kebab-case 이름을 lowerCamelCase로 바꾼다. 숫자와 숫자 사이의 `-`는 `_`가 된다.
const camel = (kebab) =>
  kebab
    .replace(/(\d)-(?=\d)/g, '$1_')
    .split('-')
    .map((segment, index) => (index === 0 ? segment : upperFirst(segment)))
    .join('')

const cssRest = (tokenPath, group) => {
  const segments = cssPath(tokenPath)
  if (segments[0] !== group) throw new Error(`Token ${tokenPath.join('.')} is not in group ${group}`)
  return segments.slice(1).join('-')
}

// 그룹 안에 숫자로 시작하는 멤버가 하나라도 있으면 모든 멤버에 접두사를 붙인다(결정 5).
const memberNames = (rests, prefix) => {
  const prefixed = rests.some((rest) => /^\d/.test(rest))
  const names = rests.map((rest) => camel(prefixed ? `${prefix}-${rest}` : rest))
  const seen = new Set()
  names.forEach((name) => {
    if (seen.has(name)) throw new Error(`Duplicate mobile member ${name} with prefix ${prefix}`)
    seen.add(name)
  })
  return names
}

const swiftCase = (mode) => (mode === 'default' ? '`default`' : camel(mode))
const kotlinEntry = (mode) => upperFirst(camel(mode))

const parseColor = (value) => {
  const hex = String(value).match(/^#([0-9a-f]{6})$/i)
  if (hex) {
    const n = Number.parseInt(hex[1], 16)
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a: 1 }
  }
  const rgba = String(value).match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)$/)
  if (rgba) {
    const [r, g, b] = rgba.slice(1, 4).map(Number)
    return { r, g, b, a: rgba[4] === undefined ? 1 : Number(rgba[4]) }
  }
  throw new Error(`Unsupported color value ${value}`)
}

const swiftColor = ({ r, g, b, a }) =>
  `Color(.sRGB, red: ${r} / 255, green: ${g} / 255, blue: ${b} / 255, opacity: ${a})`

const kotlinColor = ({ r, g, b, a }) => {
  if (a === 1) {
    const hex = [r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('').toUpperCase()
    return `Color(0xFF${hex})`
  }
  return `Color(red = ${r} / 255f, green = ${g} / 255f, blue = ${b} / 255f, alpha = ${a}f)`
}

const parsePx = (value) => {
  const match = String(value).match(/^(-?[\d.]+)(px)?$/)
  if (!match || (match[2] === undefined && Number(match[1]) !== 0)) {
    throw new Error(`Unsupported dimension ${value}`)
  }
  return Number(match[1])
}

const parseEm = (value) => {
  const match = String(value).match(/^(-?[\d.]+)em$/)
  if (!match) throw new Error(`Unsupported letter spacing ${value}`)
  return Number(match[1])
}

const kotlinDp = (n) => (n < 0 ? `(${n}).dp` : `${n}.dp`)

// CSS box-shadow 문자열을 층 목록으로 바꾼다. inset은 지원하지 않는다.
const parseShadow = (value) => {
  if (value === 'none') return []
  const layers = []
  let depth = 0
  let current = ''
  for (const char of value) {
    if (char === '(') depth += 1
    if (char === ')') depth -= 1
    if (char === ',' && depth === 0) {
      layers.push(current)
      current = ''
    } else {
      current += char
    }
  }
  layers.push(current)

  return layers.map((layer) => {
    const color = layer.match(/(rgba?\([^)]*\)|#[0-9a-f]{6})/i)
    if (!color) throw new Error(`Shadow layer without color: ${layer}`)
    const lengths = layer.replace(color[0], ' ').trim().split(/\s+/)
    if (lengths.includes('inset') || lengths.length < 2 || lengths.length > 4) {
      throw new Error(`Unsupported shadow layer ${layer}`)
    }
    const [x, y, blur = 0, spread = 0] = lengths.map(parsePx)
    return { x, y, blur, spread, color: parseColor(color[0]) }
  })
}

// 기본(Large) 크기가 가장 가까운 text style을 고르고, 똑같이 가까우면 더 큰 쪽을 고른다.
const nearestTextStyle = (size) =>
  TEXT_STYLES.reduce((best, candidate) => {
    const diff = Math.abs(candidate[1] - size)
    const bestDiff = Math.abs(best[1] - size)
    if (diff < bestDiff || (diff === bestDiff && candidate[1] > best[1])) return candidate
    return best
  })[0]

const aliasOf = (value) => {
  const match = typeof value === 'string' && value.match(/^\{(.+)\}$/)
  return match ? match[1].split('.') : undefined
}

// 토큰을 모바일 생성 모델로 바꾼다. 색은 별칭 체인을, 나머지는 해석된 값을 쓴다.
export const mobileModel = (allTokens) => {
  const byGroup = (group) => allTokens.filter((token) => token.path[0] === group)

  const primitiveTokens = byGroup('color')
  const primitiveNames = new Map()
  const primitives = memberNames(primitiveTokens.map((token) => cssRest(token.path, 'color')), 'color')
    .map((name, index) => {
      const token = primitiveTokens[index]
      primitiveNames.set(token.path.join('.'), name)
      return { name, color: parseColor(token.$value) }
    })

  const modesOf = (tokens, depth) => [...new Set(tokens.map((token) => token.path[depth]))]

  const palettes = {}
  for (const axis of ['tint', 'brand']) {
    const tokens = byGroup(axis)
    const modes = modesOf(tokens, 1)
    const memberIndex = new Map()
    const perMode = modes.map((mode) => {
      const modeTokens = tokens.filter((token) => token.path[1] === mode)
      const rests = modeTokens.map((token) => cssRest(token.path, axis))
      // 내부 brand 스케일은 숫자로 시작하므로 `c` 접두사를 붙인다(문서 예 `brand.c600`).
      const names = axis === 'brand' && rests.some((rest) => /^\d/.test(rest))
        ? rests.map((rest) => camel(`c-${rest}`))
        : memberNames(rests, axis)
      modeTokens.forEach((token, index) => memberIndex.set(cssPath(token.path).join('-'), names[index]))
      return { mode, members: names.map((name, index) => ({ name, value: modeTokens[index].original.$value })) }
    })
    const first = perMode[0].members.map((member) => member.name).join(',')
    perMode.forEach(({ mode, members }) => {
      if (members.map((member) => member.name).join(',') !== first) {
        throw new Error(`Axis ${axis} mode ${mode} does not have the same members as ${perMode[0].mode}`)
      }
    })
    if (!modes.includes(AXES[axis])) throw new Error(`Axis ${axis} has no default mode ${AXES[axis]}`)
    palettes[axis] = { modes, perMode, memberIndex }
  }

  // 별칭을 생성 코드의 참조로 바꾼다. 축 별칭은 모드와 무관하게 현재 팔레트를 가리킨다(CSS `var(--tint-*)`와 같다).
  const colorExpression = (value) => {
    const alias = aliasOf(value)
    if (!alias) return { literal: parseColor(value) }
    const [head] = alias
    if (head === 'color') {
      const name = primitiveNames.get(alias.join('.'))
      if (!name) throw new Error(`Unknown primitive color {${alias.join('.')}}`)
      return { primitive: name, alias: alias.join('.') }
    }
    if (head in palettes) {
      const name = palettes[head].memberIndex.get(cssPath(alias).join('-'))
      if (!name) throw new Error(`Unknown ${head} token {${alias.join('.')}}`)
      return { axis: head, member: name, alias: alias.join('.') }
    }
    throw new Error(`Unsupported color alias {${alias.join('.')}}`)
  }

  for (const axis of Object.keys(palettes)) {
    palettes[axis].perMode.forEach(({ members }) => {
      members.forEach((member) => {
        member.expression = colorExpression(member.value)
        if (member.expression.axis) throw new Error(`Axis palette ${axis} must not reference another axis`)
      })
    })
  }

  const semanticTokens = byGroup('semantic')
  const schemes = modesOf(semanticTokens, 1)
  if (schemes.join(',') !== 'light,dark') throw new Error(`semantic must have light and dark, got ${schemes}`)
  const colorSets = schemes.map((scheme) => {
    const tokens = semanticTokens.filter((token) => token.path[1] === scheme)
    const names = memberNames(tokens.map((token) => cssRest(token.path, 'semantic')), 'semantic')
    return {
      scheme,
      members: names.map((name, index) => ({ name, expression: colorExpression(tokens[index].original.$value) })),
    }
  })
  if (colorSets[0].members.map((m) => m.name).join() !== colorSets[1].members.map((m) => m.name).join()) {
    throw new Error('semantic.light and semantic.dark must have the same paths')
  }

  const spacingTokens = byGroup('spacing')
  const spacing = memberNames(spacingTokens.map((token) => cssRest(token.path, 'spacing')), 'spacing')
    .map((name, index) => ({ name, value: parsePx(spacingTokens[index].$value) }))

  const dimensions = DIMENSION_GROUPS.map(([group, type, description]) => {
    const tokens = byGroup(group)
    if (tokens.length === 0) throw new Error(`Dimension group ${group} has no tokens`)
    return {
      type,
      description,
      members: memberNames(tokens.map((token) => cssRest(token.path, group)), group)
        .map((name, index) => ({ name, value: parsePx(tokens[index].$value) })),
    }
  })

  const shapeTokens = byGroup('shape')
  const shapeModes = modesOf(shapeTokens, 1)
  if (!shapeModes.includes(AXES.shape)) throw new Error(`shape has no default mode ${AXES.shape}`)
  const radius = shapeModes.map((mode) => {
    // shape의 corner(CSS corner-shape 곡선과 배율)는 모바일로 옮기지 않고 radius만 생성한다.
    const tokens = shapeTokens.filter((token) => token.path[1] === mode && token.path[2] === 'radius')
    return {
      mode,
      members: memberNames(tokens.map((token) => cssRest(token.path, 'radius')), 'radius')
        .map((name, index) => ({ name, value: parsePx(tokens[index].$value) })),
    }
  })
  radius.forEach(({ mode, members }) => {
    if (members.map((m) => m.name).join() !== radius[0].members.map((m) => m.name).join()) {
      throw new Error(`shape mode ${mode} does not have the same radius members as ${radius[0].mode}`)
    }
  })

  const shadowTokens = byGroup('shadow')
  const shadow = memberNames(shadowTokens.map((token) => cssRest(token.path, 'shadow')), 'shadow')
    .map((name, index) => ({ name, layers: parseShadow(shadowTokens[index].$value) }))

  const typographyTokens = byGroup('typography')
  const typography = memberNames(typographyTokens.map((token) => cssRest(token.path, 'typography')), 'typography')
    .map((name, index) => {
      const value = typographyTokens[index].$value
      const weight = FONT_WEIGHTS[value.fontWeight]
      if (!weight) throw new Error(`Unsupported font weight ${value.fontWeight}`)
      const size = parsePx(value.fontSize)
      return {
        name,
        fontName: `Pretendard-${weight}`,
        weight: Number(value.fontWeight),
        size,
        lineHeight: parsePx(value.lineHeight),
        letterSpacing: parseEm(value.letterSpacing),
        textStyle: nearestTextStyle(size),
      }
    })

  return { primitives, palettes, colorSets, spacing, dimensions, radius, shapeModes, shadow, typography }
}

const header = (version) =>
  `// 생성된 파일이다. 직접 고치지 않는다. 원본은 @canon/tokens ${version}이고 packages/tokens/scripts/build-mobile.js가 만든다.`

const aliasComment = (expression) => (expression.alias ? ` // {${expression.alias}}` : '')

const swiftExpression = (expression) => {
  if (expression.literal) return swiftColor(expression.literal)
  if (expression.primitive) return `Primitive.${expression.primitive}`
  return `${expression.axis}.${expression.member}`
}

const kotlinExpression = (expression) => {
  if (expression.literal) return kotlinColor(expression.literal)
  if (expression.primitive) return `Primitive.${upperFirst(expression.primitive)}`
  return `${expression.axis}.${expression.member}`
}

const AXIS_TYPES = { tint: ['CanonTint', 'TintPalette'], brand: ['CanonBrand', 'BrandPalette'] }

const AXIS_DOCS = {
  tint: '배경·표면·테두리·컨트롤 중립색의 색조 축',
  brand: '브랜드 색 축',
  shape: '모서리 반경 축',
}

const swiftFiles = (model, version) => {
  const files = {}
  const lines = (...parts) => [header(version), 'import SwiftUI', '', ...parts.flat(Infinity), ''].join('\n')

  files['CanonPrimitives.swift'] = lines(
    '/// 프리미티브 색이다. 축 팔레트와 semantic 색만 참조하고 앱에는 공개하지 않는다.',
    'enum Primitive {',
    model.primitives.map(({ name, color }) => `    static let ${name} = ${swiftColor(color)}`),
    '}',
  )

  const axisEnum = (axis, type, modes) => [
    `/// ${AXIS_DOCS[axis]}의 모드다. 기본 모드(\`${AXES[axis]}\`)가 web \`:root\`의 값이다.`,
    `public enum ${type}: Hashable, Sendable {`,
    modes.map((mode) => `    case ${swiftCase(mode)}`),
    '}',
  ]

  const paletteStruct = (axis) => {
    const [enumType, type] = AXIS_TYPES[axis]
    const { perMode } = model.palettes[axis]
    return [
      `/// ${axis} 축의 모드별 팔레트다. semantic 색이 현재 모드의 팔레트를 참조한다.`,
      `struct ${type}: Equatable, Sendable {`,
      perMode[0].members.map(({ name }) => `    let ${name}: Color`),
      ...perMode.flatMap(({ mode, members }) => [
        '',
        `    static let ${swiftCase(mode)} = ${type}(`,
        members.map(({ name, expression }, index) =>
          `        ${name}: ${swiftExpression(expression)}${index === members.length - 1 ? '' : ','}${aliasComment(expression)}`),
        '    )',
      ]),
      '',
      `    static func of(_ mode: ${enumType}) -> ${type} {`,
      '        switch mode {',
      perMode.map(({ mode }) => `        case .${swiftCase(mode)}: return ${swiftCase(mode)}`),
      '        }',
      '    }',
      '}',
    ]
  }

  files['CanonAxes.swift'] = lines(
    axisEnum('tint', 'CanonTint', model.palettes.tint.modes),
    '',
    axisEnum('brand', 'CanonBrand', model.palettes.brand.modes),
    '',
    axisEnum('shape', 'CanonShape', model.shapeModes),
    '',
    paletteStruct('tint'),
    '',
    paletteStruct('brand'),
  )

  const colorFunction = ({ scheme, members }) => [
    `    static func ${scheme}(tint: TintPalette, brand: BrandPalette) -> CanonColors {`,
    '        CanonColors(',
    members.map(({ name, expression }, index) =>
      `            ${name}: ${swiftExpression(expression)}${index === members.length - 1 ? '' : ','}${aliasComment(expression)}`),
    '        )',
    '    }',
  ]

  files['CanonColors.swift'] = lines(
    '/// semantic 색 세트다. light와 dark가 각각 한 세트이고, 사용하는 지점에서 color scheme으로 고른다.',
    'public struct CanonColors: Equatable, Sendable {',
    model.colorSets[0].members.map(({ name }) => `    public let ${name}: Color`),
    '',
    colorFunction(model.colorSets[0]),
    '',
    colorFunction(model.colorSets[1]),
    '}',
  )

  files['CanonSpacing.swift'] = lines(
    '/// 간격 스케일(pt)이다. CSS px 값을 숫자 그대로 옮긴다.',
    'public enum CanonSpacing {',
    model.spacing.map(({ name, value }) => `    public static let ${name}: CGFloat = ${value}`),
    '}',
  )

  for (const { type, description, members } of model.dimensions) {
    files[`${type}.swift`] = lines(
      `/// ${description}(pt)다. CSS px 값을 숫자 그대로 옮긴다.`,
      `public enum ${type} {`,
      members.map(({ name, value }) => `    public static let ${name}: CGFloat = ${value}`),
      '}',
    )
  }

  files['CanonRadius.swift'] = lines(
    '/// shape 축 모드의 모서리 반경 스케일(pt)이다.',
    'public struct CanonRadius: Equatable, Sendable {',
    model.radius[0].members.map(({ name }) => `    public let ${name}: CGFloat`),
    ...model.radius.flatMap(({ mode, members }) => [
      '',
      `    static let ${swiftCase(mode)} = CanonRadius(`,
      members.map(({ name, value }, index) => `        ${name}: ${value}${index === members.length - 1 ? '' : ','}`),
      '    )',
    ]),
    '',
    '    static func of(_ shape: CanonShape) -> CanonRadius {',
    '        switch shape {',
    model.radius.map(({ mode }) => `        case .${swiftCase(mode)}: return ${swiftCase(mode)}`),
    '        }',
    '    }',
    '}',
  )

  const swiftLayer = ({ x, y, blur, spread, color }) =>
    `CanonShadowLayer(x: ${x}, y: ${y}, blur: ${blur}, spread: ${spread}, color: ${swiftColor(color)})`

  files['CanonShadow.swift'] = lines(
    '/// CSS box-shadow 층 하나다. 길이는 pt이고 CSS 값을 그대로 담는다. 그리는 방법은 shadow modifier가 정한다.',
    'public struct CanonShadowLayer: Equatable, Sendable {',
    '    public let x: CGFloat',
    '    public let y: CGFloat',
    '    public let blur: CGFloat',
    '    public let spread: CGFloat',
    '    public let color: Color',
    '}',
    '',
    '/// 그림자 토큰이다. 각 값은 CSS 층 목록과 같은 순서다.',
    'public enum CanonShadow {',
    model.shadow.map(({ name, layers }) => {
      if (layers.length === 0) return `    public static let ${name}: [CanonShadowLayer] = []`
      return [
        `    public static let ${name}: [CanonShadowLayer] = [`,
        ...layers.map((layer) => `        ${swiftLayer(layer)},`),
        '    ]',
      ].join('\n')
    }),
    '}',
  )

  files['CanonTypography.swift'] = lines(
    '/// 합성 글자 스타일이다. 크기와 행 높이는 Dynamic Type 기준(Large) 값(pt)이다.',
    'public struct CanonTextStyle: Equatable, Sendable {',
    '    /// Pretendard static 폰트의 PostScript 이름이다.',
    '    public let fontName: String',
    '    /// 기준 글자 크기(pt)다.',
    '    public let size: CGFloat',
    '    /// 기준 크기에서의 행 높이(pt)다.',
    '    public let lineHeight: CGFloat',
    '    /// 글자 크기에 대한 자간 비율(em)이다.',
    '    public let letterSpacing: CGFloat',
    '    /// Dynamic Type 배율의 기준 text style이다.',
    '    public let textStyle: Font.TextStyle',
    '',
    '    /// 기준 크기와 text style로 만든 Pretendard 폰트다.',
    '    public var font: Font { .custom(fontName, size: size, relativeTo: textStyle) }',
    '}',
    '',
    'public enum CanonTypography {',
    model.typography.map(({ name, fontName, size, lineHeight, letterSpacing, textStyle }) =>
      `    public static let ${name} = CanonTextStyle(fontName: "${fontName}", size: ${size}, lineHeight: ${lineHeight}, letterSpacing: ${letterSpacing}, textStyle: .${textStyle})`),
    '}',
  )

  return files
}

const kotlinFiles = (model, version) => {
  const files = {}
  const lines = (imports, ...parts) =>
    [header(version), `package ${KOTLIN_PACKAGE}`, '', ...imports.map((name) => `import ${name}`), '', ...parts.flat(Infinity), ''].join('\n')

  files['CanonPrimitives.kt'] = lines(
    ['androidx.compose.ui.graphics.Color'],
    '/** 프리미티브 색이다. 축 팔레트와 semantic 색만 참조하고 앱에는 공개하지 않는다. */',
    'internal object Primitive {',
    model.primitives.map(({ name, color }) => `    val ${upperFirst(name)} = ${kotlinColor(color)}`),
    '}',
  )

  const axisEnum = (axis, type, modes) => [
    `/** ${AXIS_DOCS[axis]}의 모드다. 기본 모드(\`${kotlinEntry(AXES[axis])}\`)가 web \`:root\`의 값이다. */`,
    `enum class ${type} {`,
    modes.map((mode, index) => `    ${kotlinEntry(mode)}${index === modes.length - 1 ? '' : ','}`),
    '}',
  ]

  const paletteClass = (axis) => {
    const [enumType, type] = AXIS_TYPES[axis]
    const { perMode } = model.palettes[axis]
    return [
      `/** ${axis} 축의 모드별 팔레트다. semantic 색이 현재 모드의 팔레트를 참조한다. */`,
      '@Immutable',
      `internal data class ${type}(`,
      perMode[0].members.map(({ name }) => `    val ${name}: Color,`),
      ') {',
      '    companion object {',
      ...perMode.flatMap(({ mode, members }) => [
        `        val ${kotlinEntry(mode)} = ${type}(`,
        members.map(({ name, expression }) => `            ${name} = ${kotlinExpression(expression)},${aliasComment(expression)}`),
        '        )',
        '',
      ]),
      `        fun of(mode: ${enumType}): ${type} = when (mode) {`,
      perMode.map(({ mode }) => `            ${enumType}.${kotlinEntry(mode)} -> ${kotlinEntry(mode)}`),
      '        }',
      '    }',
      '}',
    ]
  }

  files['CanonAxes.kt'] = lines(
    ['androidx.compose.runtime.Immutable', 'androidx.compose.ui.graphics.Color'],
    axisEnum('tint', 'CanonTint', model.palettes.tint.modes),
    '',
    axisEnum('brand', 'CanonBrand', model.palettes.brand.modes),
    '',
    axisEnum('shape', 'CanonShape', model.shapeModes),
    '',
    paletteClass('tint'),
    '',
    paletteClass('brand'),
  )

  const colorFunction = ({ scheme, members }) => {
    const unused = ['tint', 'brand'].filter((axis) => !members.some(({ expression }) => expression.axis === axis))
    return [
      ...(unused.length ? [`@Suppress("UNUSED_PARAMETER")`] : []),
      `internal fun ${scheme}Colors(tint: TintPalette, brand: BrandPalette) = CanonColors(`,
      members.map(({ name, expression }) => `    ${name} = ${kotlinExpression(expression)},${aliasComment(expression)}`),
      ')',
    ]
  }

  files['CanonColors.kt'] = lines(
    ['androidx.compose.runtime.Immutable', 'androidx.compose.ui.graphics.Color'],
    '/** semantic 색 세트다. light와 dark가 각각 한 세트이고, 테마 루트에서 한 세트를 고른다. */',
    '@Immutable',
    'data class CanonColors(',
    model.colorSets[0].members.map(({ name }) => `    val ${name}: Color,`),
    ')',
    '',
    colorFunction(model.colorSets[0]),
    '',
    colorFunction(model.colorSets[1]),
  )

  files['CanonSpacing.kt'] = lines(
    ['androidx.compose.ui.unit.Dp', 'androidx.compose.ui.unit.dp'],
    '/** 간격 스케일(dp)이다. CSS px 값을 숫자 그대로 옮긴다. */',
    'object CanonSpacing {',
    model.spacing.map(({ name, value }) => `    val ${name}: Dp = ${kotlinDp(value)}`),
    '}',
  )

  for (const { type, description, members } of model.dimensions) {
    files[`${type}.kt`] = lines(
      ['androidx.compose.ui.unit.Dp', 'androidx.compose.ui.unit.dp'],
      `/** ${description}(dp)다. CSS px 값을 숫자 그대로 옮긴다. */`,
      `object ${type} {`,
      members.map(({ name, value }) => `    val ${name}: Dp = ${kotlinDp(value)}`),
      '}',
    )
  }

  files['CanonRadius.kt'] = lines(
    ['androidx.compose.runtime.Immutable', 'androidx.compose.ui.unit.Dp', 'androidx.compose.ui.unit.dp'],
    '/** shape 축 모드의 모서리 반경 스케일(dp)이다. */',
    '@Immutable',
    'data class CanonRadius(',
    model.radius[0].members.map(({ name }) => `    val ${name}: Dp,`),
    ') {',
    '    internal companion object {',
    ...model.radius.flatMap(({ mode, members }) => [
      `        val ${kotlinEntry(mode)} = CanonRadius(`,
      members.map(({ name, value }) => `            ${name} = ${kotlinDp(value)},`),
      '        )',
      '',
    ]),
    '        fun of(shape: CanonShape): CanonRadius = when (shape) {',
    model.radius.map(({ mode }) => `            CanonShape.${kotlinEntry(mode)} -> ${kotlinEntry(mode)}`),
    '        }',
    '    }',
    '}',
  )

  const kotlinLayer = ({ x, y, blur, spread, color }) =>
    `CanonShadowLayer(x = ${kotlinDp(x)}, y = ${kotlinDp(y)}, blur = ${kotlinDp(blur)}, spread = ${kotlinDp(spread)}, color = ${kotlinColor(color)})`

  files['CanonShadow.kt'] = lines(
    ['androidx.compose.runtime.Immutable', 'androidx.compose.ui.graphics.Color', 'androidx.compose.ui.unit.Dp', 'androidx.compose.ui.unit.dp'],
    '/** CSS box-shadow 층 하나다. 길이는 dp이고 CSS 값을 그대로 담는다. 그리는 방법은 shadow modifier가 정한다. */',
    '@Immutable',
    'data class CanonShadowLayer(',
    '    val x: Dp,',
    '    val y: Dp,',
    '    val blur: Dp,',
    '    val spread: Dp,',
    '    val color: Color,',
    ')',
    '',
    '/** 그림자 토큰이다. 각 값은 CSS 층 목록과 같은 순서다. */',
    'object CanonShadow {',
    model.shadow.map(({ name, layers }) => {
      if (layers.length === 0) return `    val ${name}: List<CanonShadowLayer> = emptyList()`
      return [
        `    val ${name}: List<CanonShadowLayer> = listOf(`,
        ...layers.map((layer) => `        ${kotlinLayer(layer)},`),
        '    )',
      ].join('\n')
    }),
    '}',
  )

  files['CanonTypography.kt'] = lines(
    [
      'androidx.compose.ui.text.TextStyle',
      'androidx.compose.ui.text.font.FontWeight',
      'androidx.compose.ui.text.style.LineHeightStyle',
      'androidx.compose.ui.unit.em',
      'androidx.compose.ui.unit.sp',
    ],
    'private val CanonLineHeightStyle = LineHeightStyle(',
    '    alignment = LineHeightStyle.Alignment.Center,',
    '    trim = LineHeightStyle.Trim.None,',
    ')',
    '',
    '/** 합성 글자 스타일이다. 글꼴은 번들한 Pretendard, 글자 크기는 sp, 행간은 글자 크기에 대한 비율(em), 자간은 em이다. */',
    'object CanonTypography {',
    model.typography.map(({ name, weight, size, lineHeight, letterSpacing }) => [
      `    val ${name}: TextStyle = TextStyle(`,
      // Pretendard는 손으로 작성하는 src/main/kotlin/canon/tokens/CanonFonts.kt의 FontFamily다.
      '        fontFamily = Pretendard,',
      `        fontWeight = FontWeight.W${weight},`,
      `        fontSize = ${size}.sp,`,
      `        lineHeight = (${lineHeight}f / ${size}f).em,`,
      `        letterSpacing = (${letterSpacing}).em,`,
      '        lineHeightStyle = CanonLineHeightStyle,',
      '    )',
    ].join('\n')),
    '}',
  )

  return files
}

const writeDir = async (dir, files, extension) => {
  await fs.mkdir(dir, { recursive: true })
  // 더 생성하지 않는 파일이 남아 있지 않도록 이 디렉터리 바로 아래의 같은 확장자 이전 산출물만 지운다.
  for (const entry of await fs.readdir(dir)) {
    if (entry.endsWith(extension) && !(entry in files)) await fs.rm(path.join(dir, entry))
  }
  await Promise.all(Object.entries(files).map(([name, content]) => fs.writeFile(path.join(dir, name), content)))
}

export const buildMobileTokens = async ({
  source = path.join(ROOT, 'tokens/**/*.json'),
  swiftDir = SWIFT_OUT_DIR,
  kotlinDir = KOTLIN_OUT_DIR,
  version,
  StyleDictionary,
} = {}) => {
  StyleDictionary ??= (await import('style-dictionary')).default
  version ??= JSON.parse(await fs.readFile(path.join(ROOT, 'package.json'), 'utf8')).version

  const sd = new StyleDictionary({
    source: Array.isArray(source) ? source : [source],
    platforms: { mobile: {} },
    log: { verbosity: 'silent' },
  })
  const { allTokens } = await sd.getPlatformTokens('mobile')
  const model = mobileModel(allTokens)

  // 두 플랫폼 파일을 모두 계산한 뒤에 쓴다. 생성 중 오류가 나면 어느 디렉터리도 바뀌지 않는다.
  const swift = swiftFiles(model, version)
  const kotlin = kotlinFiles(model, version)
  await writeDir(swiftDir, swift, '.swift')
  await writeDir(kotlinDir, kotlin, '.kt')
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await buildMobileTokens()
  console.log('\nCanon mobile tokens built successfully')
}
