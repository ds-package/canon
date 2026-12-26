'use client'

import { HoverCard, MetadataList, MetadataListItem, Stack, Text, Thumbnail, Timestamp } from '@canon/react'
import { PrimitivesPlayground } from './PrimitivesPlayground.jsx'

const cover = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#BFE9FF"/><circle cx="91" cy="44" r="13" fill="#FFF4CB"/><path d="M0 87L37 37l32 40 15-16 36 35v24H0Z" fill="#315A79"/><path d="M0 99l43-26 30 14 20-7 27 23v17H0Z" fill="#60966F"/></svg>',
)

export function ThumbnailPlayground() {
  return (
    <PrimitivesPlayground>
      <div className="playground-thumbnail-stage">
        <Stack align="center"><Thumbnail src={cover} alt="산과 해" size="sm" /><Text size={13}>sm</Text></Stack>
        <Stack align="center"><Thumbnail src={cover} alt="산과 해" size="md" ratio="4/3" /><Text size={13}>md</Text></Stack>
        <Stack align="center"><Thumbnail src={cover} alt="산과 해" size="lg" ratio="16/9" /><Text size={13}>lg</Text></Stack>
        <Stack align="center"><Thumbnail src="data:image/png,invalid" alt="보고서 표지" fallback="표지 없음" size="lg" /><Text size={13}>대체 내용</Text></Stack>
        <Stack align="center"><Thumbnail alt="보고서 표지" size="lg" /><Text size={13}>빈 틀</Text></Stack>
      </div>
    </PrimitivesPlayground>
  )
}

const reportDate = '2026-12-26T08:00:00Z'

export function TimestampPlayground() {
  return (
    <PrimitivesPlayground>
      <div className="playground-timestamp-stage">
        <MetadataList direction="horizontal">
          <MetadataListItem label="날짜"><Timestamp date={reportDate} locale="ko-KR" /></MetadataListItem>
          <MetadataListItem label="날짜와 시각"><Timestamp date={reportDate} format="date-time" locale="ko-KR" timeZone="Asia/Seoul" /></MetadataListItem>
          <MetadataListItem label="상대 시간"><Timestamp date={reportDate} format="relative" locale="ko-KR" referenceTime="2026-12-26T10:00:00Z" /></MetadataListItem>
        </MetadataList>
      </div>
    </PrimitivesPlayground>
  )
}

export function HoverCardPlayground() {
  return (
    <PrimitivesPlayground>
      <div className="playground-hover-card-stage">
        <Stack align="start" gap="100">
          <p>더 자세한 내용은 <HoverCard trigger={<a id="hover-card-report" href="../metadata-list/">보고서 정보</a>}>
            <Stack gap="075">
              <Text weight="semibold">12월 보고서</Text>
              <Text>형식 PDF · 언어 한국어</Text>
              <a href="../metadata-list/">보고서 정보 보기</a>
            </Stack>
          </HoverCard>에서 확인하세요.</p>
          <a href="../timestamp/">작성일 표시 예제</a>
        </Stack>
      </div>
    </PrimitivesPlayground>
  )
}

export function MetadataListPlayground() {
  return (
    <PrimitivesPlayground>
      <div className="playground-metadata-list-stage">
        <Stack gap="100">
          <Text weight="semibold">가로</Text>
          <MetadataList direction="horizontal" gap="150">
            <MetadataListItem label="형식">PDF</MetadataListItem>
            <MetadataListItem label="언어">한국어</MetadataListItem>
          </MetadataList>
        </Stack>
        <Stack gap="100">
          <Text weight="semibold">세로</Text>
          <MetadataList gap="150">
            <MetadataListItem label="형식">PDF</MetadataListItem>
            <MetadataListItem label="언어">한국어</MetadataListItem>
          </MetadataList>
        </Stack>
      </div>
    </PrimitivesPlayground>
  )
}
