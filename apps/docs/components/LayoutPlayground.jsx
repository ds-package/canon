'use client'

import { AspectRatio, Button, Card, FormLayout, FormLayoutGroup, Grid, Section, Stack, Text, TextField } from '@canon/react'

import { PrimitivesPlayground } from './PrimitivesPlayground.jsx'

export function AspectRatioPlayground() {
  return (
    <PrimitivesPlayground>
      <Grid columns={2} gap="200">
        {['1/1', '4/3', '3/2', '16/9', '3/4'].map((ratio) => (
          <Stack key={ratio} gap="050">
            <Text size={14}>{ratio}</Text>
            <div>
              <AspectRatio ratio={ratio}>
                <img src="../../../avatar-preview.png" alt="삼각형 로고 미리보기" />
              </AspectRatio>
            </div>
          </Stack>
        ))}
      </Grid>
      <Stack gap="050">
        <Text size={14}>가로 Stack</Text>
        <Stack direction="horizontal" gap="200">
          <AspectRatio ratio="16/9"><img src="../../../avatar-preview.png" alt="16:9 로고 미리보기" /></AspectRatio>
          <AspectRatio ratio="4/3"><img src="../../../avatar-preview.png" alt="4:3 로고 미리보기" /></AspectRatio>
        </Stack>
      </Stack>
    </PrimitivesPlayground>
  )
}

export function GridPlayground() {
  return (
    <PrimitivesPlayground>
      {[1, 2, 3, 4].map((columns) => (
        <Stack key={columns} gap="050">
          <Text size={14}>{columns}열</Text>
          <Grid as="ol" columns={columns}>
            {Array.from({ length: columns }, (_, index) => (
              <li key={index}><Card variant="tinted"><Text size={13}>{index + 1}</Text></Card></li>
            ))}
          </Grid>
        </Stack>
      ))}
    </PrimitivesPlayground>
  )
}

export function FormLayoutPlayground() {
  return (
    <PrimitivesPlayground>
      <FormLayout gap="200" actions={<><Button>취소</Button><Button variant="primary">저장</Button></>}>
        <TextField label="표시 이름" defaultValue="민지" />
        <FormLayoutGroup label="연락처">
          <TextField label="이메일" description="알림을 받을 주소를 입력하세요." />
          <TextField label="전화번호" />
        </FormLayoutGroup>
      </FormLayout>
    </PrimitivesPlayground>
  )
}

export function SectionPlayground() {
  return (
    <PrimitivesPlayground>
      <Section title="보고서" level={3} description="이번 주에 공유한 자료입니다." action={<Button>새 보고서</Button>}>
        <Card><Text>주간 진행 요약</Text></Card>
      </Section>
      <Section level={3} aria-label="보관함">
        <Text color="low">보관된 보고서가 없습니다.</Text>
      </Section>
    </PrimitivesPlayground>
  )
}
