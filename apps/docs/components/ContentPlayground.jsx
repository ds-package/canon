'use client'

import { Badge, Card, Divider, Link, List, ListItem, Stack, Text } from '@canon/react'

import { PrimitivesPlayground } from './PrimitivesPlayground.jsx'

export function LinkPlayground() {
  return (
    <PrimitivesPlayground>
      <Stack gap="150">
        <Text as="p" size={16}>시작하려면 <Link href="../../">사용 가이드</Link>를 읽어 보세요.</Text>
        <Text as="p" size={16}>
          <Link href="https://github.com/whatever-you-like-hub/canon" target="_blank" newWindowLabel="새 탭에서 열림">
            GitHub에서 Canon 저장소 보기
          </Link>
        </Text>
      </Stack>
    </PrimitivesPlayground>
  )
}

export function DividerPlayground() {
  return (
    <PrimitivesPlayground>
      <Stack gap="150">
        <Text size={14}>기본 정보</Text>
        <Divider />
        <Stack direction="horizontal" gap="150">
          <Text size={14}>요약</Text>
          <Divider orientation="vertical" aria-hidden />
          <Text size={14}>상세 내용</Text>
        </Stack>
      </Stack>
    </PrimitivesPlayground>
  )
}

export function CardPlayground() {
  return (
    <PrimitivesPlayground>
      <Stack gap="150">
        <Card>
          <Stack gap="025">
            <Text size={16} weight="semibold">주간 보고서</Text>
            <Text size={14} color="low">이번 주에 공유한 자료입니다.</Text>
          </Stack>
        </Card>
        <Card variant="tinted">
          <Stack gap="025">
            <Text size={16} weight="semibold">함께 볼 자료</Text>
            <Text size={14} color="low">보고서에 인용한 자료입니다.</Text>
          </Stack>
        </Card>
      </Stack>
    </PrimitivesPlayground>
  )
}

export function ListItemPlayground() {
  return (
    <PrimitivesPlayground>
      <List>
        <ListItem>지난 보고서</ListItem>
        <ListItem
          description="이번 주 공유 자료"
          leading={<Badge>문서</Badge>}
          trailing={<Badge>PDF</Badge>}
        >
          주간 보고서
        </ListItem>
      </List>
    </PrimitivesPlayground>
  )
}
