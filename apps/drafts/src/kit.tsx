import { useEffect, useState, type ComponentType, type CSSProperties, type ReactNode } from 'react'

/** 방향 파일이 내보내는 `meta`다. 비교 화면의 제목과 설명이 된다. */
export interface DirectionMeta {
  title: string
  /** 이 방향이 무엇을 먼저 보여 주는지 한 문장으로 적는다. */
  idea: string
  /** 이 방향을 고르면 나빠지는 점을 적는다. */
  tradeoff: string
}

/** 방향 컴포넌트가 받는 prop이다. `state`는 `draft.json`의 state id다. */
export interface DirectionProps {
  state: string
}

export const TEXT_ROLES = [
  'display-60', 'display-48',
  'heading-36', 'heading-30', 'heading-24', 'heading-20',
  'body-18', 'body-18-semibold', 'body-16', 'body-16-semibold', 'body-14', 'body-14-semibold', 'body-13', 'body-13-semibold',
  'label-18', 'label-18-semibold', 'label-16', 'label-16-semibold', 'label-15', 'label-15-semibold', 'label-14', 'label-14-semibold',
  'label-13', 'label-13-semibold', 'label-12', 'label-12-semibold', 'label-11', 'label-10',
  'caption-12', 'caption-11', 'caption-10',
] as const

export type TextRole = (typeof TEXT_ROLES)[number]

/** Canon 타이포 역할 하나를 style로 바꾼다. 글자 크기와 굵기를 따로 정하지 않는다. */
export function text(role: TextRole): CSSProperties {
  const token = (name: string) => `var(--typography-${role}-${name})`
  return {
    margin: 0,
    fontFamily: token('font-family'),
    fontSize: token('font-size'),
    fontWeight: token('font-weight'),
    letterSpacing: token('letter-spacing'),
    lineHeight: token('line-height'),
  }
}

/** 화면 너비가 `min`px 이상인지 돌려준다. */
export function useWide(min = 720) {
  const query = `(min-width: ${min}px)`
  const [wide, setWide] = useState(() => typeof matchMedia === 'function' && matchMedia(query).matches)
  useEffect(() => {
    const media = matchMedia(query)
    const update = () => setWide(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [query])
  return wide
}

/**
 * Canon에 아직 없는 부품을 감싼다. 시안에만 쓰는 임시 모양이며 Canon 컴포넌트가 아니다.
 * 비교 화면에서 표시를 켜면 점선과 이름이 보이고, 검사 결과에 목록으로 남는다.
 */
export function Gap({ name, inline = false, children }: { name: string; inline?: boolean; children: ReactNode }) {
  const Tag = inline ? 'span' : 'div'
  return <Tag data-gap={name} style={{ display: inline ? 'inline-flex' : 'block' }}>{children}</Tag>
}

export interface PartConfig {
  name: string
  title: string
  inline?: boolean
  directions: string[]
  recommended: string
  chosen: string | null
}

export interface PartCandidate<Props> {
  default: ComponentType<Props>
  meta: DirectionMeta
}

export interface RegisteredPart {
  id: string
  config: PartConfig
  titles: Record<string, string>
}

/** 이 화면이 가져온 부품이다. 비교 화면이 후보 선택 칸을 만들 때 읽는다. */
export const parts: RegisteredPart[] = []

/**
 * Canon에 없는 부품의 후보를 화면에서 쓸 컴포넌트 하나로 묶는다.
 * 사용자가 고른 후보, 비교 화면에서 고른 후보, 추천 후보 순서로 쓴다.
 */
export function createPart<Props extends object>(id: string, config: PartConfig, candidates: Record<string, PartCandidate<Props>>) {
  parts.push({ id, config, titles: Object.fromEntries(config.directions.map((key) => [key, candidates[key].meta.title])) })
  const preview = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get(`part-${id}`)
  const picked = config.chosen ?? (preview && config.directions.includes(preview) ? preview : config.recommended)
  const Candidate = candidates[picked].default
  return function Part(props: Props) {
    return <Gap name={config.name} inline={config.inline}><Candidate {...props} /></Gap>
  }
}

/** 시안 도구가 쓰는 움직임의 길이(ms)다. Canon 모션 토큰(`docs/foundations/motion.md`)과 아직 맞추지 않았다. */
const DURATION = { state: 120, enter: 160, surface: 240, wait: 640 } as const
/** 새로 나타나는 요소가 움직이는 거리다. Dialog와 같은 8px이다. */
const RISE = 'var(--spacing-100)'
/** 화면이나 단계를 앞뒤로 넘길 때 움직이는 거리다. */
const STEP = 'var(--spacing-300)'
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** 상태가 바뀔 때 부드럽게 이을 속성을 고른다. 길이와 곡선은 Canon Switch와 같다. */
export function transition(...properties: ('background' | 'opacity' | 'transform')[]) {
  return properties.map((property) => `${property} ${DURATION.state}ms ease-out`).join(', ')
}

/** 정해진 길이로 한 번 움직인다. 끝나면 `done`을 부르고, 움직임을 줄인 사용자에게는 바로 부른다. */
export function play(element: HTMLElement | null, frames: Keyframe[], length: 'state' | 'enter' | 'surface', done?: () => void) {
  if (!element || still()) return done?.()
  // 끝난 모습을 잡아 두어야 화면에서 빠지기 전에 원래 자리가 잠깐 보이지 않는다.
  const animation = element.animate(frames, { duration: DURATION[length], easing: 'ease-out', fill: done ? 'forwards' : 'none' })
  // 가려진 탭에서는 애니메이션이 멈춰 onfinish가 오지 않는다. 화면이 갇히지 않도록 시간을 재서 끝낸다.
  setTimeout(() => { animation.finish(); done?.() }, DURATION[length])
}

/** 기다리는 동안 되풀이한다. 한 번의 길이는 Button의 대기 표시와 같다. */
export function repeat(element: HTMLElement | null, frames: Keyframe[], offset = 0) {
  if (!element || still()) return
  element.animate(frames, { duration: DURATION.wait, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out', delay: -offset * DURATION.wait })
}

/** 화면에 새로 나타나는 요소를 Dialog처럼 떠오르게 한다. `ref`에 넣는다. */
export function appear(element: HTMLElement | null) {
  play(element, [{ opacity: 0, transform: `translateY(${RISE})` }, { opacity: 1, transform: 'none' }], 'enter')
}

/** 앞으로 가면(1) 오른쪽에서, 돌아오면(-1) 왼쪽에서, 같은 깊이면(0) 제자리에서 나타난다. */
export function step(element: HTMLElement | null, direction: number) {
  play(element, [{ opacity: 0, transform: `translateX(calc(${STEP} * ${Math.sign(direction)}))` }, { opacity: 1, transform: 'none' }], 'enter')
}
