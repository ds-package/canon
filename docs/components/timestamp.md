---
navigation: component
---
# Timestamp

기계가 읽을 수 있는 날짜나 시각을 표시합니다.

## 선택

### 언제 쓰나

- 날짜와 시각을 보여 줄 때 씁니다.

### 쓰지 않는 경우

- 표시한 시각이 스스로 갱신되어야 할 때는 사용하지 않습니다.

## Basic usage

```tsx
import { Timestamp } from '@canon/react'

<Timestamp date="2026-12-26T08:00:00Z" format="date-time" locale="ko-KR" timeZone="Asia/Seoul" />
```

날짜만 있는 ISO 문자열은 UTC 자정으로 처리합니다.
`2026-01-01`처럼 날짜만 지정한 경우, `timeZone`에 따라 하루 앞 날짜로 보일 수 있습니다.
시각이 있는 ISO 문자열에는 `Z` 또는 `+09:00` 같은 오프셋을 붙입니다.
`relative`는 차이를 일, 시간, 분, 초 가운데 맞는 단위 하나로 표시합니다.
날짜와 시각은 24시간제로 표시합니다.
상대 시간은 그린 뒤 자동으로 갱신되지 않습니다.
시간대 기본값을 고정해 서버와 브라우저가 같은 시각을 표시하게 합니다.
Intl 데이터 버전에 따라 표시 문구는 달라질 수 있습니다.

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `date` | `Date \| string` | 필수입니다. 유효한 Date 또는 ISO 문자열입니다. |
| `format` | `'date' \| 'date-time' \| 'relative'` | 기본값은 `date`입니다. |
| `locale` | string | 기본값은 `en-US`입니다. |
| `timeZone` | string | 기본값은 `UTC`입니다. 절대 날짜와 시각을 이 시간대에서 표시합니다. |
| `referenceTime` | `Date \| string` | `relative`를 선택했을 때 필수입니다. |

## Playground

같은 시각을 날짜, 시각과 날짜, 상대 시간으로 표시하는 예제를 확인할 수 있습니다.
