import { StrictMode, type ComponentType } from 'react'
import { createRoot } from 'react-dom/client'
import type { DirectionProps } from './kit'
import type { DraftConfig } from './viewer'

/** 고른 방향을 첫 상태로 그린다. 비교 화면과 달리 주소의 값으로 상태나 테마를 바꾸지 않는다. */
export function mountSite(Page: ComponentType<DirectionProps>, { state, theme }: { state: string; theme?: DraftConfig['theme'] }) {
  Object.assign(document.documentElement.dataset, theme)
  createRoot(document.getElementById('root')!).render(<StrictMode><Page state={state} /></StrictMode>)
}
