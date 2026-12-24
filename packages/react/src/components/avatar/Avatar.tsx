import { useState } from 'react'

export interface AvatarProps {
  name: string
  src?: string
  size?: 'sm' | 'md' | 'lg'
  'aria-hidden'?: boolean
}

function AvatarImage({ src, initials }: { src: string; initials: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) return initials

  return (
    <img
      className="canon-avatar-image"
      src={src}
      alt=""
      onError={() => setFailed(true)}
      ref={(image) => {
        // 수화 전에 이미지가 이미 실패한 경우도 대체한다.
        if (image?.complete && image.naturalWidth === 0) setFailed(true)
      }}
    />
  )
}

/**
 * 사람이나 조직을 이미지나 머리글자로 나타낸다.
 *
 * <!-- canon:selection source=docs/components/avatar.md -->
 * ### 언제 쓰나
 * - 작성자나 팀을 목록 또는 프로필에서 알아볼 수 있게 표시할 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 대상의 상태나 개수를 덧붙일 때는 {@link Badge}를 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 장식용이어도 머리글자를 만들 이름이 필요하다.
 *
 * ### 예시
 * `<Avatar name="Mina Park" src="/people/mina.jpg" />`
 */
export function Avatar({ name, src, size = 'md', 'aria-hidden': hidden }: AvatarProps) {
  if (typeof name !== 'string' || !name.trim()) {
    throw new Error('Avatar requires a non-empty name')
  }
  if (src !== undefined && (typeof src !== 'string' || !src.trim())) {
    throw new Error('Avatar requires a non-empty src when provided')
  }
  if (size !== 'sm' && size !== 'md' && size !== 'lg') {
    throw new Error('Avatar requires an sm, md, or lg size')
  }

  const initials = name.split(/\s+/)
    .flatMap((word) => word.match(/[\p{L}\p{N}]/u)?.[0] ?? [])
    .slice(0, 2)
    .join('')
    .replace(/[a-z]/g, (letter) => letter.toUpperCase())

  return (
    <span className="canon-avatar" data-size={size} role={hidden ? undefined : 'img'}
      aria-label={hidden ? undefined : name} aria-hidden={hidden}>
      <span className="canon-avatar-content" aria-hidden="true">
        {src ? <AvatarImage key={src} src={src} initials={initials} /> : initials}
      </span>
    </span>
  )
}
