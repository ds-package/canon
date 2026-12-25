import { Accordion, AccordionItem, Avatar, Breadcrumb, Link, Skeleton, Stack, Text } from '@canon/react'

import { avatarSizes, skeletonShapes } from '../lib/content-navigation-playground.mjs'
import { PrimitivesPlayground } from './PrimitivesPlayground.jsx'

export function AvatarPlayground() {
  return (
    <PrimitivesPlayground>
      <div className="playground-avatar-stage">
        <span />
        <Text size={13}>이미지</Text>
        <Text size={13}>영문 머리글자</Text>
        <Text size={13}>한글 머리글자</Text>
        <Text size={13}>로드 실패</Text>
        {avatarSizes.map((size) => (
          <div className="playground-avatar-row" key={size}>
            <Text size={13}>{size}</Text>
            <Avatar name="Studio North" src="../../../avatar-preview.png" size={size} />
            <Avatar name="Mina Park" size={size} />
            <Avatar name="김 민아" size={size} />
            <Avatar name="Studio East" src="data:image/png;base64,broken" size={size} />
          </div>
        ))}
      </div>
    </PrimitivesPlayground>
  )
}

export function SkeletonPlayground() {
  return (
    <PrimitivesPlayground>
      <Stack gap="200">
        {skeletonShapes.map(([shape, label]) => (
          <Stack key={shape} gap="100">
            <Text size={13}>{label}</Text>
            <Skeleton shape={shape} />
          </Stack>
        ))}
      </Stack>
    </PrimitivesPlayground>
  )
}

export function BreadcrumbPlayground() {
  return (
    <PrimitivesPlayground>
      <Breadcrumb
        aria-label="현재 경로"
        items={[{ href: '../../', label: '문서' }, { href: '../', label: '컴포넌트' }]}
        current="Breadcrumb"
      />
    </PrimitivesPlayground>
  )
}

export function AccordionPlayground() {
  return (
    <PrimitivesPlayground>
      <Accordion defaultValue="shipping">
        <AccordionItem id="shipping" title="배송은 얼마나 걸리나요?" level={3}>
          <Text size={14}>배송은 영업일 기준 3일 걸립니다.</Text>
        </AccordionItem>
        <AccordionItem id="returns" title="반품은 어떻게 신청하나요?" level={3}>
          <Text size={14}><Link href="../../">사용 가이드</Link>에서 신청 방법을 확인하세요.</Text>
        </AccordionItem>
      </Accordion>
    </PrimitivesPlayground>
  )
}
