import { Component, StrictMode, useState, type ComponentType, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { Button, Checkbox, Select, SelectItem } from '@canon/react'
import { parts, text, type DirectionMeta, type DirectionProps } from './kit'

export interface Direction {
  id: string
  meta: DirectionMeta
  Component: ComponentType<DirectionProps>
}

export interface DraftConfig {
  title: string
  states: { id: string; label: string }[]
  directions: string[]
  chosen?: string | null
  recommended?: string
  /** 이 시안의 기본 회색 톤과 모서리다. 비교 화면에서 바꿀 수 있다. */
  theme?: { tint?: 'gray' | 'warm'; shape?: 'default' | 'sharp' | 'soft' }
}

const WIDTHS = { '390': '모바일 390', '768': '태블릿 768', '1280': '데스크톱 1280' }

class Boundary extends Component<{ children: ReactNode }, { message?: string }> {
  state: { message?: string } = {}
  static getDerivedStateFromError(error: Error) {
    return { message: error.message }
  }
  render() {
    return this.state.message ? <pre data-draft-error>{this.state.message}</pre> : this.props.children
  }
}

function applyTheme(params: URLSearchParams, theme: DraftConfig['theme']) {
  const root = document.documentElement
  root.dataset.theme = params.get('theme') ?? 'light'
  for (const key of ['tint', 'shape'] as const) {
    const value = params.get(key) ?? theme?.[key]
    if (value) root.dataset[key] = value
  }
  if (params.get('gaps') === '1') root.dataset.showGaps = ''
}

// 방향 하나를 실제 너비의 iframe 안에서 그린다. media query와 Dialog가 제품 화면과 같게 동작한다.
function Frame({ src, width, height, title }: { src: string; width: number; height: number; title: string }) {
  return <iframe title={title} src={src} style={{ width, height, border: 0, display: 'block' }} />
}

function Choice({ label, value, options, onChange }: {
  label: string
  value: string
  options: Record<string, string>
  onChange: (value: string) => void
}) {
  return (
    <Select label={label} size="sm" value={value} onValueChange={(next) => next && onChange(next)}>
      {Object.entries(options).map(([id, name]) => <SelectItem key={id} id={id}>{name}</SelectItem>)}
    </Select>
  )
}

function Viewer({ config, directions }: { config: DraftConfig; directions: Direction[] }) {
  const [state, setState] = useState(config.states[0].id)
  const [width, setWidth] = useState('390')
  const [theme, setTheme] = useState('light')
  const [tint, setTint] = useState<string>(config.theme?.tint ?? 'gray')
  const [shape, setShape] = useState<string>(config.theme?.shape ?? 'default')
  const [gaps, setGaps] = useState(false)
  const [only, setOnly] = useState<string | null>(null)
  const [picked, setPicked] = useState<Record<string, string>>({})
  const open = parts.filter(({ config: part }) => !part.chosen)
  const pixels = Number(width)
  const shown = directions.filter((direction) => !only || direction.id === only)

  return (
    <div className="viewer">
      <header>
        <h1 style={text('heading-24')}>{config.title}</h1>
        <div className="viewer-controls">
          <Choice label="상태" value={state} onChange={setState} options={Object.fromEntries(config.states.map(({ id, label }) => [id, label]))} />
          <Choice label="너비" value={width} onChange={setWidth} options={WIDTHS} />
          <Choice label="테마" value={theme} onChange={setTheme} options={{ light: '밝게', dark: '어둡게' }} />
          <Choice label="회색 톤" value={tint} onChange={setTint} options={{ gray: '기본', warm: '따뜻하게' }} />
          <Choice label="모서리" value={shape} onChange={setShape} options={{ default: '기본', sharp: '각지게', soft: '둥글게' }} />
          {open.map(({ id, config: part, titles }) => (
            <Choice key={id} label={`${part.title} 후보`} value={picked[id] ?? part.recommended} onChange={(next) => setPicked((all) => ({ ...all, [id]: next }))}
              options={Object.fromEntries(part.directions.map((key) => [key, `${key.toUpperCase()}. ${titles[key]}${key === part.recommended ? ' (추천)' : ''}`]))} />
          ))}
          <Checkbox checked={gaps} onCheckedChange={setGaps}>Canon에 없는 부품 표시</Checkbox>
        </div>
      </header>
      <main>
        {shown.map(({ id, meta }) => {
          const params = new URLSearchParams({ frame: id, state, theme, tint, shape, gaps: gaps ? '1' : '0' })
          for (const [part, candidate] of Object.entries(picked)) params.set(`part-${part}`, candidate)
          const mark = config.chosen === id ? ' (고름)' : !config.chosen && config.recommended === id ? ' (추천)' : ''
          return (
            <section key={id} aria-label={meta.title}>
              <div className="viewer-title">
                <h2 style={text('heading-20')}>{id.toUpperCase()}. {meta.title}{mark}</h2>
                {directions.length > 1 && (
                  <Button size="sm" variant="quiet" onPress={() => setOnly(only ? null : id)}>{only ? '모두 보기' : '이것만 보기'}</Button>
                )}
              </div>
              <p style={text('body-14')}>{meta.idea}</p>
              <p style={{ ...text('body-14'), color: 'var(--semantic-text-low)' }}>아쉬운 점: {meta.tradeoff}</p>
              <div className="viewer-frame">
                <Frame title={`${meta.title} 시안`} src={`?${params}`} width={pixels} height={pixels === 390 ? 844 : 800} />
              </div>
            </section>
          )
        })}
      </main>
    </div>
  )
}

export function mount(config: DraftConfig, directions: Direction[]) {
  const params = new URLSearchParams(location.search)
  const root = createRoot(document.getElementById('root')!)
  const frame = params.get('frame')
  const shot = params.get('shot')

  if (frame) {
    applyTheme(params, config.theme)
    const direction = directions.find(({ id }) => id === frame)
    if (!direction) throw new Error(`없는 방향: ${frame}`)
    const { Component: Direction } = direction
    root.render(<StrictMode><Boundary><Direction state={params.get('state') ?? config.states[0].id} /></Boundary></StrictMode>)
    // 캡처 도구가 가로 넘침과 렌더링 오류를 읽는다.
    window.setTimeout(() => {
      const page = document.documentElement
      parent.postMessage({
        height: page.scrollHeight,
        overflow: Math.max(0, page.scrollWidth - page.clientWidth),
        error: document.querySelector('[data-draft-error]')?.textContent ?? '',
      }, '*')
    }, 300)
    return
  }
  if (shot) {
    // 헤드리스 Chrome은 좁은 창을 만들지 못하므로 원하는 너비의 iframe 하나만 띄운다.
    window.addEventListener('message', (event) => {
      document.body.dataset.report = JSON.stringify(event.data)
    })
    const inner = new URLSearchParams(params)
    inner.delete('shot')
    inner.set('frame', shot)
    root.render(<Frame title="capture" src={`?${inner}`} width={Number(params.get('width'))} height={Number(params.get('height'))} />)
    return
  }
  root.render(<StrictMode><Viewer config={config} directions={directions} /></StrictMode>)
}
