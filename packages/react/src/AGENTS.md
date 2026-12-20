# src

**Parent context:** `../AGENTS.md`
**Generated:** 2026-11-22 · **Updated:** 2026-11-28

## Purpose
`index.ts`가 `@canon/react` 공개 이름을 구현에 연결한다. 컴포넌트 소스와 테스트의 실제 위치는 [공개 export](index.ts)에서 찾는다.

## Key Files

- [index.ts](index.ts)는 공개 컴포넌트와 타입을 연결한다.
- [test-setup.ts](test-setup.ts)는 jsdom에 `CSS.escape`를 보충한다.

## For AI Agents

### Working In This Directory
- 새 컴포넌트는 아래 순서를 따른다(기존 컴포넌트에서 확인한 단계만 적는다).
  1. 기존 컴포넌트 배치에 맞춰 `<Name>.tsx`와 `<Name>.test.tsx`를 같은 디렉터리에 작성한다.
  2. [index.ts](index.ts)에 컴포넌트와 타입을 export한다.
  3. [스타일 진입점](../styles.css)에서 로드되는 스타일에 `.canon-<name>`을 추가한다.
  4. [React 패키지 지침](../AGENTS.md)에 따라 공개 props와 컴포넌트 문서를 갱신한다.
  5. 새 공개 함수의 `export function` 바로 위에 한국어 JSDoc 요약을 쓴다.
  6. 컴포넌트 문서가 있으면 [제작 규칙](../../../docs/maintainers/components/README.md)과 [선택 주석 검사](../../../scripts/docs/AGENTS.md#working-in-this-directory)에 따라 표식과 `### 제약`, 최소 TSX `### 예시`를 둔다. 문서가 없는 공개 함수에는 요약과 제약을 쓴다.
  7. 문서가 있는 컴포넌트는 `apps/docs/components/<Name>Playground.jsx`, `apps/docs/lib/<name>-playground.mjs`를 만들고 `apps/docs/app/docs/[...slug]/page.jsx`의 `playgrounds` 맵에 `/docs/components/<name>` 경로로 등록, `apps/docs/app/globals.css`에 `.playground-<name>-stage` 추가
  8. 컴포넌트 문서를 추가했다면 `apps/docs/lib/docs.test.mjs`의 컴포넌트 route 목록에 `/docs/components/<name>`을 추가하고 playground 모델 테스트 작성. route 목록을 고치지 않으면 `pnpm test:docs`가 실패한다
  9. `scripts/package-consumption.test.mjs`의 export 이름 검증(ESM, CJS)과 렌더 검증에 새 컴포넌트를 포함할지 확인
  10. `.changeset/<name>-preview.md` 추가(`'@canon/react': minor`)
- 컴포넌트 파일은 `*Props` 인터페이스(또는 판별 유니온) → 검증용 `throw` → React Aria 컴포넌트 렌더 순서다. `className`은 `canon-<name>` 고정이며, 합칠 때는 `['canon-button', className].filter(Boolean).join(' ')`를 쓴다. `className`을 노출하는 것은 `Button`과 `IconButton`뿐이고, `IconButton`은 `canon-icon-button`을 더한다.
- 공개 prop 이름은 `docs/foundations/properties.md`의 `이름` 열에 있는 것만 쓴다. 후보 목록에 있는 이름은 허용 목록이 아니다.
- 모든 컴포넌트에서 `export function`으로 선언한다. validate가 함수 선언만 컴포넌트로 센다(`const` 화살표 함수는 누락된다).
- 컴포넌트 안에서 쓰는 아이콘은 `@phosphor-icons/react`의 `*Icon` 이름과 `aria-hidden`을 쓴다.

### Testing Requirements
- `pnpm --filter @canon/react test` 한 번에 모든 `*.test.tsx`를 실행한다. 한 파일만 돌릴 때는 `pnpm --filter @canon/react exec vitest run --environment jsdom Button.test.tsx`
- 테스트는 `vitest`의 `test`/`expect`, `@testing-library/react`의 `render`/`screen`/`cleanup`, `@testing-library/user-event`를 쓴다. 각 파일은 `afterEach(cleanup)`을 선언한다.
- 컴포넌트는 테스트 파일에서 [공개 진입점](index.ts)을 가리키는 상대 경로로 가져와 공개 export 경로까지 검증한다.
- 단언은 role과 접근 가능한 이름(`getByRole`), `data-*` 속성, native form 값(`FormData`), 렌더 시점 에러 메시지다. 스타일은 검증하지 않는다.

## Dependencies

### Internal
- [styles.css](../styles.css)는 공개 스타일 진입점이다.
- `docs/foundations/properties.md`, `docs/components/README.md` — 공개 props 정본과 coverage

### External
- `react-aria-components`, `@phosphor-icons/react`

## Manual Notes

이 제목 아래의 내용은 사람이 작성하며 재생성 시 보존된다.
