export type MessageFrom = 'me' | 'other'

export interface MessageProps {
  /** 말한 쪽이다. `me`는 사용자, `other`는 상대다. */
  from: MessageFrom
  children: string
}

/**
 * 주고받은 대화의 말 하나다. 사용자가 한 말만 면에 담고 상대의 말은 글로 둔다.
 *
 * ### 제약
 * - `children`은 비어 있지 않은 텍스트여야 한다(throw).
 * - 말한 쪽은 자리와 면으로만 구별된다. 보조 기술에 알릴 말한 사람의 이름은 쓰는 쪽에서 둔다.
 * - 대화 순서대로 세로로 쌓는다. 말 사이의 간격은 쓰는 쪽이 정한다.
 * - 상대의 말은 본문 글처럼 보인다. 말풍선이 양쪽에 다 필요한 메신저 화면에는 맞지 않는다.
 *
 * ### 예시
 * ```tsx
 * <Message from="me">오늘은 일찍 퇴근했어요.</Message>
 * ```
 */
export function Message({ from, children }: MessageProps) {
  if (typeof children !== 'string' || !children.trim()) {
    throw new Error('Message requires text')
  }

  return <p className="canon-message" data-from={from}>{children}</p>
}
