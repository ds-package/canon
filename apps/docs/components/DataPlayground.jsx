'use client'

import { useState } from 'react'
import { EmptyState, Link, Pagination, ProgressBar, Stack, Table, Text } from '@canon/react'

import { PrimitivesPlayground } from './PrimitivesPlayground.jsx'

export function EmptyStatePlayground() {
  return (
    <PrimitivesPlayground>
      <EmptyState title="아직 보고서가 없어요" level={3} description="가이드에서 보고서를 구성하는 방법을 확인해 보세요.">
        <Link href="../../guides/">사용 가이드 보기</Link>
      </EmptyState>
      <EmptyState title="검색 결과가 없어요" level={3} description="검색어를 바꿔 다시 찾아보세요." />
    </PrimitivesPlayground>
  )
}

export function ProgressBarPlayground() {
  return (
    <PrimitivesPlayground>
      {[
        ['업로드 대기 · 0%', 0],
        ['보고서 업로드 · 65%', 65],
        ['업로드 완료 · 100%', 100],
        ['파일 검사 중', undefined],
      ].map(([label, value]) => (
        <Stack key={label} gap="075">
          <Text size={14}>{label}</Text>
          <ProgressBar aria-label={label} value={value} />
        </Stack>
      ))}
    </PrimitivesPlayground>
  )
}

function PaginationExample({ label, initialPage, pageCount }) {
  const [page, setPage] = useState(initialPage)
  return (
    <Stack gap="075">
      <Text size={14}>{label}</Text>
      <Pagination
        aria-label={label}
        page={page}
        pageCount={pageCount}
        onPageChange={setPage}
        previousLabel="이전"
        nextLabel="다음"
        getPageLabel={(number) => `${number}페이지`}
      />
    </Stack>
  )
}

export function PaginationPlayground() {
  return (
    <PrimitivesPlayground>
      <PaginationExample label="검색 결과" initialPage={1} pageCount={3} />
      <PaginationExample label="전체 보고서" initialPage={6} pageCount={12} />
      <PaginationExample label="보관된 보고서" initialPage={12} pageCount={12} />
    </PrimitivesPlayground>
  )
}

export function TablePlayground() {
  return (
    <PrimitivesPlayground>
      <Table
        caption="주간 보고서"
        columns={[
          { id: 'title', label: '제목', rowHeader: true },
          { id: 'date', label: '작성 날짜' },
          { id: 'views', label: '조회 수', align: 'end' },
        ]}
        rows={[
          { id: 'december', cells: ['12월 프로젝트 진행 요약', '2026-12-25', '128'] },
          { id: 'november', cells: ['11월 프로젝트 진행 요약', '2026-11-27', '64'] },
        ]}
      />
    </PrimitivesPlayground>
  )
}
