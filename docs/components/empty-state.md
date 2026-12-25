---
navigation: component
---
# EmptyState

콘텐츠가 비어 있는 이유와 이어서 할 수 있는 행동을 안내합니다.

## 선택

### 언제 쓰나

- 첫 사용, 검색 결과 없음처럼 표시할 내용이 없는 영역을 설명할 때 씁니다.

### 쓰지 않는 경우

- 콘텐츠가 로딩 중이면 진행 상태에 맞춰 [Spinner](./spinner.md)나 [ProgressBar](./progress-bar.md)를 씁니다.
- 콘텐츠를 유지하면서 안내를 더할 때는 [Banner](./banner.md)를 씁니다.

## Basic usage

```tsx
import { Button, EmptyState } from '@canon/react'

<EmptyState title="아직 보고서가 없어요" level={2} description="첫 보고서를 만들어 보세요.">
  <Button onPress={createReport}>보고서 만들기</Button>
</EmptyState>
```

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `title` | `string` | 비어 있지 않은 제목입니다. |
| `level` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | 페이지의 제목 계층에 맞춰 지정합니다. |
| `description` | `string` | 이유나 다음 행동을 보충 설명합니다. |
| `children` | `ReactNode` | 버튼이나 링크처럼 이어서 할 수 있는 행동입니다. |

제목의 시각 크기는 고정하고 문서의 heading 수준만 지정합니다.
그림이나 아이콘을 위한 자리는 제공하지 않습니다.

## Playground

다음 행동이 있는 첫 사용 화면과 행동 없이 안내하는 검색 결과 화면을 확인합니다.
