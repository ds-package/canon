import { promises as fs } from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')

// Theme axes that vary independently of the light/dark scheme (semantic.light/dark).
// axis -> mode applied on :root; every other mode becomes [data-<axis>="<mode>"].
const AXES = { tint: 'cool', brand: 'default', shape: 'default' }

const toKebab = (segment) =>
  String(segment)
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[.\s]+/g, '-')
    .toLowerCase()

const cssPath = (pathSegments) => {
  const tokenPath = [...pathSegments]

  if (tokenPath[0] === 'shape') {
    // shape.<mode>.radius.md -> --radius-md (shape swaps the public radius scale)
    tokenPath.splice(0, 2)
  } else if (tokenPath[0] === 'semantic' || tokenPath[0] in AXES) {
    tokenPath.splice(1, 1)
  }

  if (tokenPath[0] === 'typography' && tokenPath.at(-1) === 'default') {
    tokenPath.pop()
  }

  return tokenPath.map(toKebab)
}

const cssName = (pathSegments) => `--${cssPath(pathSegments).join('-')}`

const cssValue = (value) => {
  if (typeof value === 'string') {
    const alias = value.match(/^\{(.+)\}$/)
    if (alias) return `var(${cssName(alias[1].split('.'))})`
  }

  return String(value)
}

// [name, value] pairs, so duplicate checks never re-parse rendered CSS.
const tokenDeclarations = (token) => {
  if (token.path[0] !== 'typography') return [[cssName(token.path), cssValue(token.original.$value)]]
  const tokenPath = cssPath(token.path)
  return Object.entries(token.original.$value).map(([property, value]) => [
    `--${[...tokenPath, toKebab(property)].join('-')}`,
    cssValue(value),
  ])
}

const declarations = (tokens) => {
  const names = new Set()
  return tokens.flatMap(tokenDeclarations).map(([name, value]) => {
    if (names.has(name)) throw new Error(`Duplicate CSS variable ${name} in one selector`)
    names.add(name)
    return `  ${name}: ${value};`
  }).join('\n')
}

const setDeep = (target, pathSegments, value) => {
  let cursor = target

  pathSegments.forEach((segment, index) => {
    const last = index === pathSegments.length - 1
    if (Object.hasOwn(cursor, segment)) {
      if (last || typeof cursor[segment] !== 'object') {
        throw new Error(`Duplicate Tailwind token ${pathSegments.join('.')}`)
      }
    } else {
      // Plain assignment to "__proto__" would replace the prototype instead of adding a key.
      Object.defineProperty(cursor, segment, {
        value: last ? value : {},
        enumerable: true,
        writable: true,
        configurable: true,
      })
    }
    cursor = cursor[segment]
  })
}

const isAxisToken = (token) => token.path[0] in AXES
const isDefaultAxisMode = (token) => token.path[1] === AXES[token.path[0]]

const formatCss = ({ dictionary }) => {
  const primitiveTokens = dictionary.allTokens.filter(
    (token) =>
      token.path[0] !== 'semantic' &&
      token.path[0] !== 'typography' &&
      !isAxisToken(token),
  )
  const defaultAxisTokens = dictionary.allTokens.filter(
    (token) => isAxisToken(token) && isDefaultAxisMode(token),
  )
  const axisBlocks = Object.keys(AXES).flatMap((axis) => {
    const modes = [
      ...new Set(
        dictionary.allTokens
          .filter((token) => token.path[0] === axis && token.path[1] !== AXES[axis])
          .map((token) => token.path[1]),
      ),
    ]

    return modes.flatMap((mode) => [
      `[data-${axis}="${mode}"] {`,
      declarations(dictionary.allTokens.filter(
        (token) => token.path[0] === axis && token.path[1] === mode,
      )),
      '}',
      '',
    ])
  })
  const typographyTokens = dictionary.allTokens.filter(
    (token) => token.path[0] === 'typography',
  )
  const lightTokens = dictionary.allTokens.filter(
    (token) => token.path[0] === 'semantic' && token.path[1] === 'light',
  )
  const darkTokens = dictionary.allTokens.filter(
    (token) => token.path[0] === 'semantic' && token.path[1] === 'dark',
  )

  const root = declarations([
    ...primitiveTokens,
    ...typographyTokens,
    ...defaultAxisTokens,
    ...lightTokens,
  ])
  const dark = declarations(darkTokens)

  return [
    '/* Canon Design System CSS Variables */',
    '/* Auto-generated. Do not edit. */',
    '',
    ':root {',
    root,
    '}',
    '',
    ...axisBlocks,
    '[data-theme="dark"] {',
    dark,
    '}',
    '',
    '@media (prefers-color-scheme: dark) {',
    '  :root:not([data-theme="light"]) {',
    dark.replace(/^/gm, '  '),
    '  }',
    '}',
    '',
  ].join('\n')
}

const formatTailwind = ({ dictionary }) => {
  const extend = {
    colors: {},
    spacing: {},
    borderRadius: {},
    boxShadow: {},
    fontFamily: {},
    fontSize: {},
    fontWeight: {},
    lineHeight: {},
    letterSpacing: {},
  }

  dictionary.allTokens.forEach((token) => {
    const [category, second, ...rest] = token.path
    let target
    let tokenPath

    if (category === 'semantic' && second === 'light') {
      target = extend.colors
      tokenPath = ['semantic', ...rest]
    } else if (category === 'color') {
      target = extend.colors
      tokenPath = [second, ...rest]
    } else if (category === 'spacing') {
      target = extend.spacing
      tokenPath = [second, ...rest]
    } else if (category === 'brand' && second === AXES.brand) {
      target = extend.colors
      tokenPath = ['brand', ...rest]
    } else if (category === 'shape' && second === AXES.shape && rest[0] === 'radius') {
      target = extend.borderRadius
      tokenPath = rest.slice(1)
    } else if (category === 'shadow') {
      target = extend.boxShadow
      tokenPath = [second, ...rest]
    } else if (category === 'font' && second === 'family') {
      target = extend.fontFamily
      tokenPath = rest
    } else if (category === 'font' && second === 'size') {
      target = extend.fontSize
      tokenPath = rest
    } else if (category === 'font' && second === 'weight') {
      target = extend.fontWeight
      tokenPath = rest
    } else if (category === 'line-height') {
      target = extend.lineHeight
      tokenPath = [second, ...rest]
    } else if (category === 'letter-spacing') {
      target = extend.letterSpacing
      tokenPath = [second, ...rest]
    }

    if (target && tokenPath.length > 0) {
      setDeep(target, tokenPath, `var(${cssName(token.path)})`)
    }
  })

  return [
    '/* Canon Design System Tailwind v4 preset */',
    '/* Auto-generated. Do not edit. */',
    '',
    "/** @type {import('tailwindcss').Config} */",
    `export default ${JSON.stringify({ theme: { extend } }, null, 2)}`,
    '',
  ].join('\n')
}

export const buildTokens = async ({
  source = path.join(ROOT, 'tokens/**/*.json'),
  outDir = path.join(ROOT, 'dist'),
  StyleDictionary,
} = {}) => {
  StyleDictionary ??= (await import('style-dictionary')).default
  // Keep internal names lossless; only the CSS formatter flattens public names.
  StyleDictionary.registerTransform({
    name: 'canon/full-path',
    type: 'name',
    transform: (token) => JSON.stringify(token.path),
  })
  StyleDictionary.registerFormat({ name: 'canon/css-variables', format: formatCss })
  StyleDictionary.registerFormat({ name: 'canon/tailwind-preset', format: formatTailwind })

  const sd = new StyleDictionary({
    source: Array.isArray(source) ? source : [source],
    platforms: {
      css: {
        transforms: ['canon/full-path'],
        buildPath: path.join(outDir, 'css/'),
        files: [{ destination: 'variables.css', format: 'canon/css-variables' }],
      },
      tailwind: {
        transforms: ['canon/full-path'],
        buildPath: path.join(outDir, 'tailwind/'),
        files: [{ destination: 'preset.js', format: 'canon/tailwind-preset' }],
      },
    },
  })

  await sd.buildAllPlatforms()
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await buildTokens()
  console.log('\nCanon tokens built successfully')
}
