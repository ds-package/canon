---
verified: 2026-12-24
navigation: component
---
# Field

Field는 레이블이 없는 폼 컨트롤 하나에 레이블과 설명, 검증 오류를 연결합니다.
컨트롤의 값과 입력 동작은 사용하는 컨트롤이 관리합니다.
Field는 내부 입력에 스타일을 적용하지 않으므로 사용하는 쪽에서 직접 적용합니다.
Playground에 보이는 입력 모양은 문서 전용 스타일입니다.

## 선택

### 언제 쓰나

- 네이티브 입력이나 직접 만든 컨트롤에 레이블과 검증 메시지가 필요할 때 씁니다.

### 쓰지 않는 경우

- TextField, Select처럼 레이블과 검증 메시지를 자체적으로 제공하는 컨트롤은 해당 컴포넌트의 prop을 씁니다.

## Basic usage

```tsx
import { Field } from '@canon/react'

<Field label="이메일" description="회사 이메일을 입력해 주세요.">
  {(controlProps) => <input {...controlProps} type="email" name="email" />}
</Field>
```

## Props

| Prop | 타입 | 기본값·의미 |
| --- | --- | --- |
| `label` | `ReactNode` | 화면에 표시하는 필수 레이블입니다. |
| `children` | `(controlProps) => ReactNode` | 연결 속성을 받아 컨트롤을 렌더링합니다. |
| `description` | `ReactNode` | 입력 조건을 설명합니다. |
| `errorMessage` | `ReactNode` | `invalid`일 때 필수이며 설명 아래에 표시합니다. |
| `invalid` | `boolean` | 기본값은 `false`입니다. 검증 실패를 컨트롤에 전달합니다. |
| `disabled` | `boolean` | 기본값은 `false`입니다. 컨트롤에 비활성 상태를 전달합니다. |

`children`이 받는 `id`, `disabled`, `aria-describedby`, `aria-invalid`를 `input`, `textarea`, `select`처럼 네이티브 레이블과 연결할 수 있는 요소 하나에 전달합니다.
컨트롤에 연결할 설명이 더 있다면 기존 `aria-describedby` 값에 해당 ID를 공백으로 이어 붙입니다.

## Playground

상태를 바꾸면 레이블, 설명, 오류 메시지, 비활성 입력을 확인할 수 있습니다.
Reset은 기본 상태와 입력값으로 돌아가고, Copy JSX는 현재 예시의 JSX를 복사합니다.
