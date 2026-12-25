import { useState } from 'react'
import { VisuallyHidden } from '../visually-hidden/VisuallyHidden'
import { AspectRatio } from '../aspect-ratio/AspectRatio'

const sizes = ['sm', 'md', 'lg'] as const
const ratios = ['1/1', '4/3', '16/9'] as const

export interface ThumbnailProps {
  alt: string
  src?: string
  fallback?: string
  size?: (typeof sizes)[number]
  ratio?: (typeof ratios)[number]
}

function ThumbnailImage({ src, alt, fallback }: Pick<ThumbnailProps, 'alt' | 'fallback'> & { src: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) return <ThumbnailFallback alt={alt} fallback={fallback} />

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      ref={(image) => {
        // 수화 전에 끝난 요청은 디코딩 실패를 확인해 대체한다.
        if (image?.complete && image.naturalWidth === 0 && typeof image.decode === 'function') {
          let active = true
          image.decode().catch(() => {
            if (active) setFailed(true)
          })
          return () => { active = false }
        }
      }}
    />
  )
}

function ThumbnailFallback({ alt, fallback }: Pick<ThumbnailProps, 'alt' | 'fallback'>) {
  if (fallback === undefined) return <VisuallyHidden>{alt}</VisuallyHidden>
  return <span className="canon-thumbnail-fallback">{fallback}</span>
}

/**
 * 목록이나 카드에서 콘텐츠 이미지를 작게 미리 보여 준다.
 *
 * <!-- canon:selection source=docs/components/thumbnail.md -->
 * ### 언제 쓰나
 * - 목록이나 카드에 콘텐츠의 표지나 대표 이미지를 표시할 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 사람이나 조직을 나타낼 때는 {@link Avatar}를 씁니다.
 * - 큰 이미지나 영상의 비율을 예약할 때는 {@link AspectRatio}를 씁니다.
 * <!-- /canon:selection -->
 *
 * ### 제약
 * - 장식용 이미지에는 빈 alt를 명시한다.
 *
 * ### 예시
 * `<Thumbnail src="/cover.jpg" alt="보고서 표지" ratio="4/3" />`
 */
export function Thumbnail({ alt, src, fallback, size = 'md', ratio = '1/1' }: ThumbnailProps) {
  if (typeof alt !== 'string' || (alt && !alt.trim())) {
    throw new Error('Thumbnail requires alt text or an empty alt for decoration')
  }
  if (src !== undefined && (typeof src !== 'string' || !src.trim())) {
    throw new Error('Thumbnail requires a non-empty src when provided')
  }
  if (!sizes.includes(size)) throw new Error('Thumbnail requires an sm, md, or lg size')
  if (!ratios.includes(ratio)) throw new Error('Thumbnail requires a ratio of 1/1, 4/3, or 16/9')

  return (
    <div className="canon-thumbnail" data-size={size} aria-hidden={alt === '' || undefined}>
      <AspectRatio ratio={ratio}>
        {src
          ? <ThumbnailImage key={src} src={src} alt={alt} fallback={fallback} />
          : <ThumbnailFallback alt={alt} fallback={fallback} />}
      </AspectRatio>
    </div>
  )
}
