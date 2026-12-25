---
navigation: component
---
# Pagination

같은 화면에서 페이지 단위로 나눈 결과를 탐색합니다.

## 선택

### 언제 쓰나

- 검색 결과나 보고서처럼 같은 영역에서 여러 페이지의 결과를 차례로 확인할 때 씁니다.

### 쓰지 않는 경우

- 목적지가 별도 URL이면 [Link](./link.md)를 씁니다.
- 같은 화면의 다른 내용 패널을 고를 때는 [Tabs](./tabs.md)를 씁니다.

## Basic usage

```tsx
import { Pagination } from '@canon/react'

<Pagination
  aria-label="보고서 페이지"
  page={page}
  pageCount={12}
  onPageChange={setPage}
  previousLabel="이전"
  nextLabel="다음"
  getPageLabel={(number) => `${number}페이지`}
/>
```

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `aria-label` | `string` | 비어 있지 않은 탐색 이름입니다. |
| `page` | `number` | 1부터 시작하는 현재 페이지입니다. |
| `pageCount` | `number` | 전체 페이지 수입니다. 1 이상의 정수를 지정합니다. |
| `onPageChange` | `(page: number) => void` | 다른 페이지를 선택하면 호출됩니다. 호출한 쪽에서 현재 페이지와 결과를 갱신합니다. |
| `previousLabel` | `string` | 이전 버튼의 글자입니다. 기본값은 `Previous`입니다. |
| `nextLabel` | `string` | 다음 버튼의 글자입니다. 기본값은 `Next`입니다. |
| `getPageLabel` | `(page: number) => string` | 번호 버튼의 접근 가능한 이름을 반환합니다. 기본값은 `Page 3`과 같은 형식입니다. |

전체 페이지가 7개 이하면 모든 번호를 표시합니다.
8개부터는 번호와 줄임표를 합쳐 항상 7자리를 표시합니다.
현재 페이지가 처음 4페이지 안에 있으면 처음 5개 번호와 마지막 페이지를 표시합니다.
마지막 4페이지 안에 있으면 첫 페이지와 마지막 5개 번호를 표시합니다.
그 사이에서는 첫 페이지, 현재 페이지와 그 양옆, 마지막 페이지를 표시합니다.
번호가 빠진 구간에는 줄임표를 둡니다.

처음과 끝에서는 각각 이전, 다음 버튼이 비활성이며, 키보드 포커스는 그대로 유지됩니다.
결과가 0건이면 Pagination을 그리지 않습니다.
결과가 줄어 페이지 수가 바뀌면 `page`를 새 범위에 맞춘 뒤 함께 반영합니다.
서비스 언어에 맞춰 이전, 다음, 번호 버튼 이름을 지정합니다.

## Playground

짧은 목록과 번호를 줄인 목록에서 페이지를 바꾸고 처음과 끝의 버튼 상태를 확인합니다.
