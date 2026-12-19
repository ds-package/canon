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
  'body-18', 'body-18-strong', 'body-16', 'body-16-strong', 'body-14', 'body-14-strong', 'body-13', 'body-13-strong',
  'label-18', 'label-18-strong', 'label-16', 'label-16-strong', 'label-14', 'label-14-strong',
  'label-13', 'label-13-strong', 'label-12', 'label-12-strong', 'label-11', 'label-10',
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

/** 화면에 새로 나타나는 요소를 짧게 떠오르게 한다. 움직임을 줄인 사용자에게는 그대로 보인다. */
export function appear(element: HTMLElement | null) {
  if (!element || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  element.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'ease-out' })
}
