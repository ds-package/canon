import assert from 'node:assert/strict'
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { AXES } from './build.js'
import { buildMobileTokens, KOTLIN_OUT_DIR, SWIFT_OUT_DIR } from './build-mobile.js'

// 모바일 생성 파일의 신선도와 CSS 대조를 검사한다(docs/decisions/mobile-tokens.md 결정 3).
const css = await readFile(new URL('../dist/css/variables.css', import.meta.url), 'utf8')

// 생성기가 쓰는 확장자만 읽는다. 같은 디렉터리의 다른 파일은 생성 결과가 아니다.
const readGenerated = async (dir) => {
  const names = (await readdir(dir)).filter((name) => /\.(swift|kt)$/.test(name)).sort()
  return Object.fromEntries(await Promise.all(names.map(async (name) => [name, await readFile(path.join(dir, name), 'utf8')])))
}

const swift = await readGenerated(SWIFT_OUT_DIR)
const kotlin = await readGenerated(KOTLIN_OUT_DIR)

test('committed mobile token files match a fresh generation byte for byte', async (t) => {
  const temp = await mkdtemp(path.join(tmpdir(), 'canon-mobile-'))
  t.after(() => rm(temp, { recursive: true, force: true }))
  await buildMobileTokens({ swiftDir: path.join(temp, 'swift'), kotlinDir: path.join(temp, 'kotlin') })

  const freshSwift = await readGenerated(path.join(temp, 'swift'))
  const freshKotlin = await readGenerated(path.join(temp, 'kotlin'))
  assert.deepEqual(Object.keys(swift), Object.keys(freshSwift), 'Swift file list is stale. Run node packages/tokens/scripts/build-mobile.js')
  assert.deepEqual(Object.keys(kotlin), Object.keys(freshKotlin), 'Kotlin file list is stale. Run node packages/tokens/scripts/build-mobile.js')
  for (const [name, content] of Object.entries(freshSwift)) {
    assert.equal(swift[name], content, `${name} is stale. Run node packages/tokens/scripts/build-mobile.js`)
  }
  for (const [name, content] of Object.entries(freshKotlin)) {
    assert.equal(kotlin[name], content, `${name} is stale. Run node packages/tokens/scripts/build-mobile.js`)
  }
  assert.match(Object.values(freshSwift)[0].split('\n')[0], /^\/\/ 생성된 파일이다\..*@canon\/tokens \d+\.\d+\.\d+/)
})

// CSS 블록을 셀렉터별 선언으로 나눈다. media 안의 다크 블록(`:root:not([data-theme="light"])`)은 따로 모으고,
// [data-theme="dark"]와 같은 내용인지 아래 테스트가 확인한다. 값 대조는 [data-theme="dark"]만 쓴다.
const cssBlocks = new Map()
{
  const stack = []
  for (const line of css.split('\n')) {
    const open = line.match(/^\s*(.+?) \{$/)
    if (open) {
      stack.push(open[1])
      if (!cssBlocks.has(open[1])) cssBlocks.set(open[1], new Map())
      continue
    }
    if (/^\s*\}$/.test(line)) {
      stack.pop()
      continue
    }
    const declaration = line.match(/^\s*(--[\w-]+):\s*(.+);$/)
    if (declaration) cssBlocks.get(stack.at(-1)).set(declaration[1], declaration[2])
  }
}

const allCssNames = new Set([...cssBlocks.values()].flatMap((block) => [...block.keys()]))

const axisModes = (axis) => [
  AXES[axis],
  ...[...cssBlocks.keys()].map((selector) => selector.match(new RegExp(`^\\[data-${axis}="(.+)"\\]$`))?.[1]).filter(Boolean),
]

const cssEnvironment = ({ scheme, tint, brand, shape }) => {
  const env = new Map(cssBlocks.get(':root'))
  for (const [axis, mode] of Object.entries({ tint, brand, shape })) {
    if (mode !== AXES[axis]) for (const [name, value] of cssBlocks.get(`[data-${axis}="${mode}"]`)) env.set(name, value)
  }
  if (scheme === 'dark') for (const [name, value] of cssBlocks.get('[data-theme="dark"]')) env.set(name, value)
  return env
}

const resolve = (env, name, seen = new Set()) => {
  assert.ok(!seen.has(name), `Circular CSS variable ${name}`)
  assert.ok(env.has(name), `Missing CSS variable ${name}`)
  seen.add(name)
  return env.get(name).replace(/var\((--[\w-]+)\)/g, (_, inner) => resolve(env, inner, new Set(seen)))
}

const colorKey = ({ r, g, b, a }) => `${r},${g},${b},${Number(a.toFixed(4))}`

const cssColor = (value) => {
  const hex = value.match(/^#([0-9a-f]{6})$/i)
  if (hex) {
    const n = Number.parseInt(hex[1], 16)
    return colorKey({ r: n >> 16, g: (n >> 8) & 255, b: n & 255, a: 1 })
  }
  const rgba = value.match(/^rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)$/)
  assert.ok(rgba, `Unsupported CSS color ${value}`)
  return colorKey({ r: +rgba[1], g: +rgba[2], b: +rgba[3], a: +rgba[4] })
}

const cssLength = (value) => {
  assert.match(value, /^-?[\d.]+(px)?$/)
  return Number.parseFloat(value)
}

const cssShadow = (value) => {
  if (value === 'none') return []
  return value.split(/,(?![^(]*\))/).map((layer) => {
    const color = layer.match(/rgba\([^)]*\)|#[0-9a-f]{6}/i)[0]
    const [x, y, blur = 0, spread = 0] = layer.replace(color, '').trim().split(/\s+/).map(cssLength)
    return { x, y, blur, spread, color: cssColor(color) }
  })
}

// 결정 5의 이름 규칙을 생성기와 따로 구현한다.
const translate = (rest) => rest.replace(/(\d)-(?=\d)/g, '$1_').replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase())

const expectedMembers = (group, rests) => {
  const prefixed = rests.some((rest) => /^\d/.test(rest))
  return new Map(rests.map((rest) => [rest, translate(prefixed ? `${group}-${rest}` : rest)]))
}

const restsOf = (group) =>
  [...allCssNames].filter((name) => name.startsWith(`--${group}-`)).map((name) => name.slice(group.length + 3))

const TYPOGRAPHY_PROPERTY = /-(font-family|font-size|font-weight|letter-spacing|line-height)$/
const members = {
  semantic: expectedMembers('semantic', restsOf('semantic')),
  spacing: expectedMembers('spacing', restsOf('spacing')),
  radius: expectedMembers('radius', restsOf('radius')),
  shadow: expectedMembers('shadow', restsOf('shadow')),
  control: expectedMembers('control', restsOf('control')),
  icon: expectedMembers('icon', restsOf('icon')),
  border: expectedMembers('border', restsOf('border')),
  typography: expectedMembers('typography', [...new Set(restsOf('typography').map((rest) => {
    assert.match(rest, TYPOGRAPHY_PROPERTY)
    return rest.replace(TYPOGRAPHY_PROPERTY, '')
  }))]),
}

const swiftColor = (literal) => {
  const match = literal.match(/^Color\(\.sRGB, red: (\d+) \/ 255, green: (\d+) \/ 255, blue: (\d+) \/ 255, opacity: ([\d.]+)\)$/)
  assert.ok(match, `Unexpected Swift color ${literal}`)
  return colorKey({ r: +match[1], g: +match[2], b: +match[3], a: +match[4] })
}

const kotlinColor = (literal) => {
  const hex = literal.match(/^Color\(0xFF([0-9A-F]{6})\)$/)
  if (hex) {
    const n = Number.parseInt(hex[1], 16)
    return colorKey({ r: n >> 16, g: (n >> 8) & 255, b: n & 255, a: 1 })
  }
  const match = literal.match(/^Color\(red = (\d+) \/ 255f, green = (\d+) \/ 255f, blue = (\d+) \/ 255f, alpha = ([\d.]+)f\)$/)
  assert.ok(match, `Unexpected Kotlin color ${literal}`)
  return colorKey({ r: +match[1], g: +match[2], b: +match[3], a: +match[4] })
}

const kotlinDp = (literal) => {
  const match = literal.match(/^\(?(-?[\d.]+)\)?\.dp$/)
  assert.ok(match, `Unexpected Kotlin Dp ${literal}`)
  return Number(match[1])
}

// `name: value,` 또는 `name = value,` 줄을 읽는다. 줄 끝 주석과 쉼표는 버린다.
const argumentLines = (body, separator) =>
  new Map(body.split('\n').filter((line) => line.trim()).map((line) => {
    const match = line.replace(/\s\/\/ .*$/, '').trim().replace(/,$/, '').match(new RegExp(`^(\\w+)${separator}(.+)$`))
    assert.ok(match, `Unexpected argument line ${line}`)
    return [match[1], match[2]]
  }))

const enumCases = (source, type, pattern) =>
  [...source.match(new RegExp(`enum (?:class )?${type}[^{]*\\{([\\s\\S]*?)\\n\\}`))[1].matchAll(pattern)].map((m) => m[1])

const unquote = (name) => name.replace(/`/g, '')

const platformModel = (platform) => {
  const files = platform === 'swift' ? swift : kotlin
  const ext = platform === 'swift' ? 'swift' : 'kt'
  const file = (name) => {
    const source = files[`${name}.${ext}`]
    assert.ok(source, `Missing generated ${name}.${ext}`)
    return source
  }
  const color = platform === 'swift' ? swiftColor : kotlinColor
  const separator = platform === 'swift' ? ': ' : ' = '

  const primitives = new Map(
    [...file('CanonPrimitives').matchAll(/^ {4}(?:static )?(?:let|val) (\w+) = (Color\(.*\))$/gm)]
      .map(([, name, literal]) => [name, color(literal)]),
  )

  const evaluate = (expression, palettes) => {
    if (expression.startsWith('Color(')) return color(expression)
    const [owner, member] = expression.split('.')
    if (owner === 'Primitive') {
      assert.ok(primitives.has(member), `Unknown primitive ${member}`)
      return primitives.get(member)
    }
    assert.ok(palettes[owner]?.has(member), `Unknown ${owner} member ${member}`)
    return palettes[owner].get(member)
  }

  const axes = file('CanonAxes')
  const palettes = {}
  for (const [axis, type] of [['tint', 'TintPalette'], ['brand', 'BrandPalette']]) {
    const pattern = platform === 'swift'
      ? new RegExp(`^ {4}static let (\\S+) = ${type}\\(\\n([\\s\\S]*?)\\n {4}\\)`, 'gm')
      : new RegExp(`^ {8}val (\\w+) = ${type}\\(\\n([\\s\\S]*?)\\n {8}\\)`, 'gm')
    palettes[axis] = new Map([...axes.matchAll(pattern)].map(([, mode, body]) => [
      unquote(mode).toLowerCase(),
      new Map([...argumentLines(body, separator)].map(([name, expression]) => [name, evaluate(expression, {})])),
    ]))
  }

  const colorsSource = file('CanonColors')
  const colorPattern = platform === 'swift'
    ? /static func (light|dark)\(tint: TintPalette, brand: BrandPalette\) -> CanonColors \{\n\s+CanonColors\(\n([\s\S]*?)\n\s+\)\n/g
    : /internal fun (light|dark)Colors\(tint: TintPalette, brand: BrandPalette\) = CanonColors\(\n([\s\S]*?)\n\)/g
  const colorSets = new Map([...colorsSource.matchAll(colorPattern)].map(([, scheme, body]) => [scheme, argumentLines(body, separator)]))
  const colorMembers = platform === 'swift'
    ? [...colorsSource.matchAll(/^ {4}public let (\w+): Color$/gm)].map((m) => m[1])
    : [...colorsSource.matchAll(/^ {4}val (\w+): Color,$/gm)].map((m) => m[1])

  const spacingSource = file('CanonSpacing')
  const spacing = new Map(platform === 'swift'
    ? [...spacingSource.matchAll(/^ {4}public static let (\w+): CGFloat = (-?[\d.]+)$/gm)].map(([, n, v]) => [n, Number(v)])
    : [...spacingSource.matchAll(/^ {4}val (\w+): Dp = (.+)$/gm)].map(([, n, v]) => [n, kotlinDp(v)]))

  // 컴포넌트 치수 그룹은 CanonSpacing과 같은 모양이다.
  const dimension = (type) => {
    const source = file(type)
    return new Map(platform === 'swift'
      ? [...source.matchAll(/^ {4}public static let (\w+): CGFloat = (-?[\d.]+)$/gm)].map(([, n, v]) => [n, Number(v)])
      : [...source.matchAll(/^ {4}val (\w+): Dp = (.+)$/gm)].map(([, n, v]) => [n, kotlinDp(v)]))
  }
  const dimensions = { control: dimension('CanonControl'), icon: dimension('CanonIcon'), border: dimension('CanonBorder') }

  const radiusSource = file('CanonRadius')
  const radiusPattern = platform === 'swift'
    ? /^ {4}static let (\S+) = CanonRadius\(\n([\s\S]*?)\n {4}\)/gm
    : /^ {8}val (\w+) = CanonRadius\(\n([\s\S]*?)\n {8}\)/gm
  const radius = new Map([...radiusSource.matchAll(radiusPattern)].map(([, mode, body]) => [
    unquote(mode).toLowerCase(),
    new Map([...argumentLines(body, separator)].map(([n, v]) => [n, platform === 'swift' ? Number(v) : kotlinDp(v)])),
  ]))
  const radiusMembers = platform === 'swift'
    ? [...radiusSource.matchAll(/^ {4}public let (\w+): CGFloat$/gm)].map((m) => m[1])
    : [...radiusSource.matchAll(/^ {4}val (\w+): Dp,$/gm)].map((m) => m[1])

  const shadowSource = file('CanonShadow')
  const layerPattern = platform === 'swift'
    ? /CanonShadowLayer\(x: (-?[\d.]+), y: (-?[\d.]+), blur: (-?[\d.]+), spread: (-?[\d.]+), color: (Color\([^)]*\))\)/g
    : /CanonShadowLayer\(x = (\S+), y = (\S+), blur = (\S+), spread = (\S+), color = (Color\([^)]*\))\)/g
  const length = platform === 'swift' ? Number : kotlinDp
  const shadowBody = shadowSource.slice(shadowSource.indexOf(platform === 'swift' ? 'public enum CanonShadow {' : 'object CanonShadow {'))
  const shadow = new Map(shadowBody.split(/^ {4}(?=public static let |val )/m).slice(1).map((chunk) => {
    const name = chunk.match(/^(?:public static let|val) (\w+): /)[1]
    return [name, [...chunk.matchAll(layerPattern)].map(([, x, y, blur, spread, literal]) => ({
      x: length(x), y: length(y), blur: length(blur), spread: length(spread), color: color(literal),
    }))]
  }))

  const typographySource = file('CanonTypography')
  const typography = new Map(platform === 'swift'
    ? [...typographySource.matchAll(/public static let (\w+) = CanonTextStyle\(fontName: "Pretendard-(\w+)", size: ([\d.]+), lineHeight: ([\d.]+), letterSpacing: (-?[\d.]+), textStyle: \.(\w+)\)/g)]
      .map(([, name, weight, size, lineHeight, letterSpacing, textStyle]) => [name, {
        weight: { Regular: 400, Medium: 500, SemiBold: 600, Bold: 700 }[weight],
        size: Number(size), lineHeight: Number(lineHeight), letterSpacing: Number(letterSpacing), textStyle,
      }])
    : [...typographySource.matchAll(/val (\w+): TextStyle = TextStyle\(\n\s+fontFamily = Pretendard,\n\s+fontWeight = FontWeight\.W(\d+),\n\s+fontSize = ([\d.]+)\.sp,\n\s+lineHeight = \(([\d.]+)f \/ ([\d.]+)f\)\.em,\n\s+letterSpacing = \((-?[\d.]+)\)\.em,\n\s+lineHeightStyle = CanonLineHeightStyle,\n/g)]
      .map(([, name, weight, size, lineHeight, base, letterSpacing]) => {
        assert.equal(base, size, `${name} lineHeight em must be relative to its own font size`)
        return [name, { weight: Number(weight), size: Number(size), lineHeight: Number(lineHeight), letterSpacing: Number(letterSpacing) }]
      }))

  const modes = Object.fromEntries(['CanonTint', 'CanonBrand', 'CanonShape'].map((type) => [
    type,
    platform === 'swift'
      ? enumCases(axes, type, /case (\S+)/g).map(unquote)
      : enumCases(axes, type, /^\s+(\w+),?$/gm).map((m) => m.toLowerCase()),
  ]))

  return { evaluate, palettes, colorSets, colorMembers, spacing, dimensions, radius, radiusMembers, shadow, typography, modes }
}

const platforms = { swift: platformModel('swift'), kotlin: platformModel('kotlin') }

const sorted = (values) => [...values].sort()

for (const [platform, model] of Object.entries(platforms)) {
  test(`${platform} public members correspond 1:1 to CSS variables`, () => {
    assert.deepEqual(sorted(model.colorMembers), sorted(members.semantic.values()))
    for (const scheme of ['light', 'dark']) {
      assert.deepEqual(sorted(model.colorSets.get(scheme).keys()), sorted(members.semantic.values()), `${scheme} color set`)
    }
    assert.deepEqual(sorted(model.spacing.keys()), sorted(members.spacing.values()))
    for (const group of ['control', 'icon', 'border']) {
      assert.ok(members[group].size > 0, `CSS has no --${group}-* variables`)
      assert.deepEqual(sorted(model.dimensions[group].keys()), sorted(members[group].values()), group)
    }
    assert.deepEqual(sorted(model.radiusMembers), sorted(members.radius.values()))
    assert.deepEqual(sorted(model.shadow.keys()), sorted(members.shadow.values()))
    assert.deepEqual(sorted(model.typography.keys()), sorted(members.typography.values()))
  })

  test(`${platform} axis modes match the CSS theme selectors`, () => {
    assert.deepEqual(sorted(model.modes.CanonTint), sorted(axisModes('tint')))
    assert.deepEqual(sorted(model.modes.CanonBrand), sorted(axisModes('brand')))
    assert.deepEqual(sorted(model.modes.CanonShape), sorted(axisModes('shape')))
    assert.deepEqual(sorted(model.palettes.tint.keys()), sorted(axisModes('tint')))
    assert.deepEqual(sorted(model.palettes.brand.keys()), sorted(axisModes('brand')))
    assert.deepEqual(sorted(model.radius.keys()), sorted(axisModes('shape')))
  })

  test(`${platform} literals equal the resolved CSS var() chain for every scheme and axis combination`, () => {
    const mismatches = []
    const check = (label, actual, expected) => {
      if (JSON.stringify(actual) !== JSON.stringify(expected)) mismatches.push({ label, actual, expected })
    }
    let combinations = 0

    for (const scheme of ['light', 'dark']) {
      for (const tint of axisModes('tint')) {
        for (const brand of axisModes('brand')) {
          for (const shape of axisModes('shape')) {
            combinations += 1
            const combo = `${scheme}/${tint}/${brand}/${shape}`
            const env = cssEnvironment({ scheme, tint, brand, shape })
            const palettes = { tint: model.palettes.tint.get(tint), brand: model.palettes.brand.get(brand) }

            for (const [rest, member] of members.semantic) {
              check(`${combo} --semantic-${rest}`,
                model.evaluate(model.colorSets.get(scheme).get(member), palettes),
                cssColor(resolve(env, `--semantic-${rest}`)))
            }
            for (const [rest, member] of members.radius) {
              check(`${combo} --radius-${rest}`, model.radius.get(shape).get(member), cssLength(resolve(env, `--radius-${rest}`)))
            }
            for (const [rest, member] of members.spacing) {
              check(`${combo} --spacing-${rest}`, model.spacing.get(member), cssLength(resolve(env, `--spacing-${rest}`)))
            }
            for (const group of ['control', 'icon', 'border']) {
              for (const [rest, member] of members[group]) {
                check(`${combo} --${group}-${rest}`, model.dimensions[group].get(member), cssLength(resolve(env, `--${group}-${rest}`)))
              }
            }
            for (const [rest, member] of members.shadow) {
              check(`${combo} --shadow-${rest}`, model.shadow.get(member), cssShadow(resolve(env, `--shadow-${rest}`)))
            }
            for (const [rest, member] of members.typography) {
              const style = model.typography.get(member)
              const property = (name) => resolve(env, `--typography-${rest}-${name}`)
              const expected = {
                weight: Number(property('font-weight')),
                size: cssLength(property('font-size')),
                lineHeight: cssLength(property('line-height')),
                letterSpacing: Number(property('letter-spacing').match(/^(-?[\d.]+)em$/)[1]),
              }
              const { textStyle, ...actual } = style
              check(`${combo} --typography-${rest}-*`, actual, expected)
              assert.match(property('font-family'), /Pretendard/)
            }
          }
        }
      }
    }

    assert.ok(combinations >= 2 * 2, 'Expected light/dark and at least two tint modes')
    assert.deepEqual(mismatches, [])
  })
}

// 결정 15: 기본(Large) 크기가 가장 가까운 text style, 같으면 더 큰 쪽이다.
test('swift typography picks the nearest Dynamic Type text style', () => {
  const large = { largeTitle: 34, title: 28, title2: 22, title3: 20, body: 17, callout: 16, subheadline: 15, footnote: 13, caption: 12, caption2: 11 }
  for (const [name, { size, textStyle }] of platforms.swift.typography) {
    const best = Object.entries(large).sort(([, a], [, b]) => Math.abs(a - size) - Math.abs(b - size) || b - a)[0][0]
    assert.equal(textStyle, best, `${name} (${size}pt)`)
  }
  assert.equal(platforms.swift.typography.get('heading36').textStyle, 'largeTitle')
  assert.equal(platforms.swift.typography.get('body16').textStyle, 'callout')
  assert.equal(platforms.swift.typography.get('body14').textStyle, 'subheadline')
})

test('the system dark block repeats the explicit dark block', () => {
  const explicit = cssBlocks.get('[data-theme="dark"]')
  const system = cssBlocks.get(':root:not([data-theme="light"])')
  assert.ok(explicit && system, 'Expected [data-theme="dark"] and the prefers-color-scheme dark block')
  assert.deepEqual([...system], [...explicit])
})

// 결정 4: semantic 색, spacing, radius, shadow, typography, 컴포넌트 치수(control, icon, border)와 그 값 타입, 결정 7·10의 축 enum만 공개한다.
const PUBLIC_TYPES = {
  swift: ['CanonBorder', 'CanonBrand', 'CanonColors', 'CanonControl', 'CanonIcon', 'CanonRadius', 'CanonShadow', 'CanonShadowLayer', 'CanonShape', 'CanonSpacing', 'CanonTextStyle', 'CanonTint', 'CanonTypography'],
  kotlin: ['CanonBorder', 'CanonBrand', 'CanonColors', 'CanonControl', 'CanonIcon', 'CanonRadius', 'CanonShadow', 'CanonShadowLayer', 'CanonShape', 'CanonSpacing', 'CanonTint', 'CanonTypography'],
}

test('generated files declare only the public types of decision 4', () => {
  const declared = (files, pattern) => sorted(Object.values(files).flatMap((source) => [...source.matchAll(pattern)].map((match) => match[1])))
  assert.deepEqual(declared(swift, /^public (?:struct|enum|final class|class) (\w+)/gm), sorted(PUBLIC_TYPES.swift))
  assert.deepEqual(declared(kotlin, /^(?:@\w+\s+)*(?:data class|enum class|class|object|interface) (\w+)/gm), sorted(PUBLIC_TYPES.kotlin))
})

test('each axis of() maps every mode to the palette of the same name', () => {
  const axes = { swift: swift['CanonAxes.swift'], kotlin: kotlin['CanonAxes.kt'] }
  for (const [type, axis] of [['CanonTint', 'tint'], ['CanonBrand', 'brand']]) {
    const swiftCases = [...axes.swift.match(new RegExp(`static func of\\(_ mode: ${type}\\)[\\s\\S]*?\\n {4}\\}`))[0].matchAll(/case \.(\S+): return (\S+)/g)]
    assert.deepEqual(sorted(swiftCases.map(([, mode]) => unquote(mode))), sorted(axisModes(axis)), `swift ${type}.of cases`)
    for (const [, mode, palette] of swiftCases) assert.equal(palette, mode, `swift ${type}.of(.${mode})`)
    const kotlinCases = [...axes.kotlin.match(new RegExp(`fun of\\(mode: ${type}\\)[\\s\\S]*?\\n {8}\\}`))[0].matchAll(new RegExp(`${type}\\.(\\w+) -> (\\w+)`, 'g'))]
    assert.deepEqual(sorted(kotlinCases.map(([, mode]) => mode.toLowerCase())), sorted(axisModes(axis)), `kotlin ${type}.of cases`)
    for (const [, mode, palette] of kotlinCases) assert.equal(palette, mode, `kotlin ${type}.of(${mode})`)
  }
})

