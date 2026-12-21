import type { ReactNode } from 'react'

export interface NoteProps {
  /** 날짜나 노트 이름이다. */
  title: string
  /** 한 줄에 문장 하나씩 적는다. */
  lines: string[]
  /** 노트 아래에 두는 동작이나 설명이다. */
  children?: ReactNode
}

/**
 * 짧은 문장을 한 줄씩 적은 기록이다. 문장마다 줄을 그어 한 줄이 기록 하나임을 보여 준다.
 *
 * ### 제약
 * - `title`은 비어 있지 않은 텍스트여야 한다(throw).
 * - `lines`의 항목 하나가 한 줄이다. 문단이나 서식이 있는 글에는 쓰지 않는다.
 * - 제목은 `h3`다. 화면의 제목 단계가 맞지 않으면 쓰는 쪽의 구조를 먼저 맞춘다.
 * - 글이 길거나 문장이 많으면 줄이 촘촘해 보인다.
 *
 * ### 예시
 * ```tsx
 * <Note title="3월 4일" lines={['점심에 산책을 했다.', '저녁은 집에서 먹었다.']} />
 * ```
 */
export function Note({ title, lines, children }: NoteProps) {
  if (typeof title !== 'string' || !title.trim()) {
    throw new Error('Note requires a title')
  }

  return (
    <article className="canon-note">
      <h3 className="canon-note-title">{title}</h3>
      <ul className="canon-note-lines">
        {lines.map((line, index) => <li key={`${index}:${line}`} className="canon-note-line">{line}</li>)}
      </ul>
      {children && <div className="canon-note-footer">{children}</div>}
    </article>
  )
}
