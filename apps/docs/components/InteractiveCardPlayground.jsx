'use client'

import { useState } from 'react'
import { ClickableCard, InfoTip, SelectableCard, SelectableCardGroup, Stack, Text } from '@canon/react'
import { PrimitivesPlayground } from './PrimitivesPlayground.jsx'

export function ClickableCardPlayground() {
  const [preview, setPreview] = useState(false)

  return (
    <PrimitivesPlayground>
      <Stack gap="100">
        <ClickableCard href="../card/">Card 사용법 보기</ClickableCard>
        <ClickableCard onPress={() => setPreview(!preview)}>보고서 미리보기 전환</ClickableCard>
        <ClickableCard href="../card/" disabled>읽기 권한이 없는 보고서</ClickableCard>
        <ClickableCard onPress={() => {}} disabled>준비 중인 미리보기</ClickableCard>
        {preview && <Text as="p">이번 주 보고서 미리보기입니다.</Text>}
      </Stack>
    </PrimitivesPlayground>
  )
}

export function SelectableCardPlayground() {
  return (
    <PrimitivesPlayground>
      <Stack gap="100">
        <SelectableCard defaultChecked description="작업이 끝나면 이메일로 알려 드립니다.">완료 알림</SelectableCard>
        <SelectableCard>새 댓글 알림</SelectableCard>
        <SelectableCard disabled>관리자 알림</SelectableCard>
        <SelectableCard disabled defaultChecked>보안 알림</SelectableCard>
      </Stack>
    </PrimitivesPlayground>
  )
}

export function SelectableCardGroupPlayground() {
  return (
    <PrimitivesPlayground>
      <Stack gap="200">
        <Stack gap="100">
          <span id="card-playground-plan"><Text weight="semibold">요금제</Text></span>
          <SelectableCardGroup aria-labelledby="card-playground-plan" selectionMode="single" defaultValue="basic">
            <SelectableCard value="basic" description="개인 작업 공간">기본</SelectableCard>
            <SelectableCard value="team" description="팀 작업 공간">팀</SelectableCard>
            <SelectableCard value="enterprise" disabled>기업</SelectableCard>
          </SelectableCardGroup>
        </Stack>
        <Stack gap="100">
          <span id="card-playground-topics"><Text weight="semibold">관심 주제</Text></span>
          <SelectableCardGroup aria-labelledby="card-playground-topics" selectionMode="multiple" defaultValue={['design']}>
            <SelectableCard value="design">디자인</SelectableCard>
            <SelectableCard value="research">리서치</SelectableCard>
            <SelectableCard value="engineering" disabled>개발</SelectableCard>
          </SelectableCardGroup>
        </Stack>
        <Stack gap="100">
          <span id="card-playground-paused"><Text weight="semibold">변경할 수 없는 알림</Text></span>
          <SelectableCardGroup aria-labelledby="card-playground-paused" selectionMode="multiple" defaultValue={['security']} disabled>
            <SelectableCard value="security">보안 알림</SelectableCard>
            <SelectableCard value="updates">업데이트 알림</SelectableCard>
          </SelectableCardGroup>
        </Stack>
      </Stack>
    </PrimitivesPlayground>
  )
}

export function InfoTipPlayground() {
  return (
    <PrimitivesPlayground>
      <Stack direction="horizontal" align="center" gap="100">
        <Text>보관 기간</Text>
        <InfoTip aria-label="파일 보관 기간 안내">파일을 30일 동안 보관합니다.</InfoTip>
      </Stack>
    </PrimitivesPlayground>
  )
}
