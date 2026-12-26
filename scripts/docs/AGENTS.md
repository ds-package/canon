# docs

**Parent context:** `../AGENTS.md`
**Generated:** 2026-11-22 · **Updated:** 2026-11-28

## Purpose
`scripts/docs/`는 `DESIGN.md`, `docs/`, `apps/docs`, `@canon/react` 공개 타입이 서로 어긋나지 않는지 검사하는 문서 검증기를 담는다. 새 컴포넌트나 문서를 추가할 때 어떤 상수와 문서 표를 함께 고쳐야 하는지가 이 파일의 검사 항목에 박혀 있다.

## Key Files

| File | Description |
|------|-------------|
| `validate.mjs` | `validateDocs(root)`가 오류 문자열 배열을 돌려준다. 직접 실행(`node scripts/docs/validate.mjs`, 루트에서)하면 `process.cwd()`를 root로 검사하고 오류가 있으면 종료 코드 1이다. |
| `inputs.mjs` | 검증기가 읽는 경로 규칙 `CHECKED_PATHS`, `SKIPPED_SEGMENTS`, `isCheckedPath`. 의존성이 없어 `scripts/hooks/consistency.mjs`가 typescript 없이 import한다. 로컬 절대 경로 검사 대상과 hook 감시 경로가 이 규칙 하나를 쓴다. |
| `validate.test.mjs` | 임시 디렉터리에 fixture 저장소를 만들어 `validateDocs`를 검증하는 `node:test` 테스트 28개. |
| [sync-comments.mjs](sync-comments.mjs) | `packages/react/src/` 아래의 TSX를 재귀로 읽고 테스트를 제외한다. `pnpm sync:comments`는 전체를 검증한 뒤 파일마다 임시 완성본으로 교체한다. `--check`는 쓰기 없이 검사한다. |
| [sync-comments.test.mjs](sync-comments.test.mjs) | 평면·중첩 소스에서 생성, CLI 종료 코드, 링크·표식 검사, 오류 시 쓰기 방지를 검증한다. |

## For AI Agents

### Working In This Directory
검증 항목은 `validateDocs`가 순서대로 실행한다.

1. **route 링크** (`validateRouteLinks`): `ROUTE_DOCUMENTS`(`DESIGN.md`, `docs/README.md`)가 존재하고 모든 로컬 링크가 repo 안의 실제 파일을 가리켜야 한다. repo 밖으로 나가는 링크도 오류다. 링크는 인라인 형식만 읽는다.
   - `DESIGN.md`는 `REQUIRED_DESIGN_ROUTES` 6행을 요구한다. 각 항목의 질문 문구와 대상 링크가 같은 줄에 있어야 한다: token naming(`컬러 토큰의 이름` → `./docs/foundations/color.md`), Figma migration(`Figma 변수, 스타일, 컴포넌트를 안전하게 변경한다`) → `./docs/maintainers/figma-workflow.md`, component property model(`React props, runtime 상태, Figma property의 책임과 이름을 정한다`) → `./docs/foundations/properties.md`, interaction decision(`interaction foundation`) → `./docs/decisions/interaction-foundation.md`, docs platform decision(`docs web, search, playground`) → `./docs/decisions/docs-platform.md`, component selection(`제품 상황에 맞는 컴포넌트를 고른다`) → `./docs/guides/README.md`.
   - `DESIGN.md`에 문장 `추정하지 않고 미확인으로 남긴다`가 있어야 한다.
2. **decision frontmatter** (`validateDecisions`): `docs/decisions/` 바로 아래 모든 `.md`에 `id`, `status`, `verified`가 있어야 한다. `status`는 `proposed`/`adopted`/`superseded`/`deprecated` 중 하나, `verified`는 `YYYY-MM-DD`, `id`는 중복 불가다. frontmatter는 한 줄 scalar만 읽는다. 새 decision 문서는 이 필드를 반드시 넣는다.
3. **apps/docs 무Markdown** (`validateDocsApp`): `apps/docs`에서 `node_modules`, `.next`, `out`을 뺀 모든 `.md`/`.mdx`는 오류다.
4. **runtime status** (`validateRuntimeStatus`): `packages/react/package.json`이 있으면 `RUNTIME_STATUS_DOCUMENTS`(`docs/README.md`, `docs/guides/README.md`, `docs/decisions/interaction-foundation.md`) 각각에 문자열 `@canon/react`가 있어야 한다. `docs/README.md`는 시작 가이드라 예시 하나만 보이므로 컴포넌트 이름 목록은 검사하지 않고, 나머지 두 문서에는 `RUNTIME_STATUS_COMPONENTS`의 모든 이름이 들어 있어야 한다. 현재 목록: Button, IconButton, Checkbox, Dialog, Menu, NumberField, Popover, RadioGroup, Select, Switch, TextField, TextArea, Tooltip.
5. **앵커 링크** (`validateAnchorLinks`): `DESIGN.md`와 `docs/**/*.md`의 inline 링크 중 같은 문서(`](#…)`)나 다른 Markdown 문서(`](./x.md#…)`)로 가는 앵커는 오류다. docs 사이트(`apps/docs/components/MarkdownPage.jsx`)는 remark-gfm만 쓰고 heading id를 만들지 않아 앵커가 이동하지 않는다. `.md`가 아닌 대상(코드 파일의 행 앵커 등), 외부 URL, inline code, fenced code(`FENCE`: 들여쓴 fence, `~~~`, 네 개 이상의 backtick, 닫히지 않은 fence)는 읽지 않는다. 절을 가리키려면 문서만 링크하고 절 이름을 본문에 쓴다.
6. **CSS token 변수** (`validateCssTokenVariables`): `packages/react/styles.css`와 그 파일이 `@import "./…"`로 읽는 파일(주석 제외, 적용 순서로 이어 붙인다)의 모든 `var(--이름)`은 tokens 빌드 변수, 이어 붙인 CSS가 선언한 변수(`--canon-button-solid:` 같은 지역 변수), `CSS_RUNTIME_VARIABLES`(`--trigger-width`, `--visual-viewport-height`, `--disclosure-panel-height`. React Aria가 요소 style에 설정한다) 중 하나여야 한다. tokens 변수 이름은 dist 없이 계산한다. `packages/tokens/tokens/*.json`의 `$value` leaf 경로에 `packages/tokens/scripts/build.js`가 export하는 `cssPath`를 적용하고, `typography` 합성 token은 build.js처럼 속성마다 `--<경로>-<kebab 속성>`을 만든다. kebab 규칙도 build.js가 export하는 `toKebab`을 쓴다. 계산한 이름 집합은 빌드한 `dist/css/variables.css`의 선언 이름 집합과 같다. styles.css나 build.js가 없으면 건너뛴다.
7. **로컬 절대 경로** (`validateLocalPaths`): git 저장소면 `git ls-files -z`가 돌려준 추적 파일만, 아니면(테스트 fixture, 복사본) 디렉터리 walk 결과를 읽는다. walk는 `SKIPPED_SEGMENTS`(`node_modules`, `dist`, `.next`, `out`, `.omc`, `.git`, `worktrees`, `__pycache__`) 디렉터리와 symlink를 따라가지 않는다. 그중 `isCheckedPath`(`inputs.mjs`)가 참이고 `LOCAL_PATH_EXTENSIONS`(`.diff` 포함)인 파일에서 `LOCAL_PATH_PATTERN`(사용자 홈 `/Users/<name>/`·`/home/<name>/`, macOS 임시 디렉터리 `/private/var/…`·`/private/tmp/…`·`/var/folders` 아래, 홈의 인증서 디렉터리)에 맞는 경로를 찾으면 `<파일>:<행>: local absolute path …` 오류다. 대상은 `DESIGN.md`, 모든 `AGENTS.md`, `docs/`, `scripts/`, `apps/docs/`, `evals/agent-usage/`(결과 기록 포함), 각 `packages/<이름>/src`·`scripts`, `packages/react/styles.css`, `packages/tokens/tokens/`, `.github/`, `.claude/settings.json`이다. URL 안의 경로와 `<name>` 같은 자리표시자는 걸리지 않는다. 경로는 저장소 상대 경로나 환경 변수로 쓴다. 의도된 예외는 `LOCAL_PATH_ALLOWED`(검사기 테스트 `scripts/docs/validate.test.mjs`)다.
8. **property coverage** (`validatePropertyCoverage`): TypeScript compiler API로 `packages/react/src/index.ts`의 공개 export를 읽어 `docs/components/README.md`와 `docs/foundations/properties.md`에 대조한다.
   - 이름이 `Props`로 끝나는 모든 공개 export는 `docs/components/README.md`의 `## Implementation coverage matrix` 표에서 `` `XxxProps` `` 행과 그 행의 props 목록이 실제 타입 속성과 정확히 일치해야 한다. 누락과 초과 모두 오류다.
   - 모든 공개 prop 이름은 `docs/foundations/properties.md`의 `## Shared contract`와 `### React` 절의 표에서 `이름` 열에 백틱으로 적힌 이름 집합에 있어야 한다(`readContractNames`). 다른 열, 본문, iOS·Android 표는 읽지 않는다. 후보를 allowlist에 넣지 않으려면 `이름` 열에 쓰지 않는다.
   - 함수 선언인 공개 컴포넌트는 모두 `docs/components/README.md`의 `## Implementation coverage matrix` 첫 열에 있어야 하고(링크 여부는 상관없다), 반대로 matrix에만 있는 이름은 오류다. `Public type` 열이 `-`인 행은 아직 구현하지 않은 후보라 건너뛴다.
   - **CSS data 값** (`validateCssDataValues`): `packages/react/styles.css`와 그 파일이 `@import "./…"`로 읽는 파일(주석 제외, 적용 순서로 이어 붙인다)에서 `[data-<prop>="<값>"]`(작은따옴표와 따옴표 없는 값도 읽는다)의 `CSS_DATA_PROPS`(`variant`, `shape`, `size`, `orientation`) 값을 읽는다. 속성의 소유 클래스는 속성 바로 앞 compound 선택자(괄호 밖 공백·결합자·쉼표 없이 이어진 부분)의 가장 가까운 `.canon-*`다. `.canon-x:is([data-a="b"])`처럼 `:is()`, `:where()` 안의 속성도 바깥 클래스에 속한다. 소유 클래스를 정할 수 없으면 `cannot find the .canon-* class that owns …` 오류다. 클래스는 `CSS_DATA_CLASSES`가 props 타입에 잇는다(`canon-button`은 ButtonProps, IconButtonProps, ToggleButtonProps). 숫자 literal union(`size?: 13 | 14`)은 문자열로 바꿔 대조한다. 값이 잇는 타입들의 같은 이름 literal union 어디에도 없으면 오류, 목록에 없는 클래스가 이 속성을 쓰면 오류다. 반대로 매핑된 타입의 union 값마다 규칙이 있어야 한다. 예외는 컴포넌트 기본값이다(함수 인자 `{ prop = 값 }: XxxProps`에서 읽는다. 예: IconButton `shape="square"`는 기본 스타일로 그린다). 이 속성을 literal union으로 가진 공개 타입이 `CSS_DATA_CLASSES`에 없어도 오류다. 새 컴포넌트 클래스가 data 선택자를 쓰면 이 목록에 추가한다.
   - **playground** (`validatePlaygrounds`): `apps/docs/lib/*-playground.mjs`를 import해 `get<Name>PlaygroundModel(initial<Name>PlaygroundState)`를 실행한다. `GROUPED_PLAYGROUNDS`에 적힌 파일(여러 컴포넌트의 예시를 묶은 playground)은 건너뛰고, 그 밖의 파일에 두 export 중 하나라도 없으면 오류다. 모델의 `component`(없으면 파일 이름의 PascalCase)로 `<Component>Props`를 찾고, 모델의 `*Props` 객체 키는 그 타입의 prop이어야 하며 literal union prop의 값은 union 안이어야 한다. `<name>PlaygroundOptions`를 export하면 구조는 `{ [state.component 값]: { [prop]: 허용 값[] } }`이고 허용 값 집합이 union과 집합으로 같아야 한다(`sameValues`는 중복과 순서를 무시한다). 그 그룹으로 연 모델 값은 컴포넌트 기본값(literal 기본값이 있는 prop만)과 같아야 한다.
   - **문서 예시 값** (`validateDocExamples`): 대상은 `DESIGN.md`, `docs/**/*.md`, 공개 컴포넌트 JSDoc(`getDocumentationComment`. 배포 `.d.ts`로 나간다)이다. fenced code와 inline code의 `<Component … prop="값"`(작은따옴표 값 포함) 태그는 `<Component>Props`로 대조한다. 문자열 literal 하나뿐인 식 `prop={"값"}`, `prop={'값'}`도 읽고, 그 밖의 `{…}` 안(중첩 태그 포함)은 건너뛴다. inline code 전체가 `` `prop="값"` ``이면 그 문서의 컴포넌트 Props로 대조한다. 문서의 컴포넌트는 `docs/components/README.md`의 coverage matrix가 링크로 잇는 `docs/components/` 문서의 컴포넌트이고, JSDoc은 그 컴포넌트 자신이다. 같은 문장(한 줄 안에서 `.` 뒤 공백으로 나눈다)에 그 밖의 Canon 공개 컴포넌트 이름이 있으면 inline 값은 대조하지 않는다. prop이 literal union이면 값이 union 안이어야 한다. 객체 형태 `{ variant: "quiet" }`는 어느 컴포넌트의 props인지 정할 수 없는 객체(playground 모델, style 객체)가 많아 대조하지 않는다. `DOC_EXAMPLE_EXCLUDED_PREFIXES`(`docs/decisions/`)는 결정 당시 값을 보존하므로 제외한다. 쓰지 말라는 예시로 union 밖 값을 인용해야 하면 `DOC_EXAMPLE_ALLOWED`에 `<문서>:<Props>.<prop>="<값>"`로 추가한다(현재 비어 있다).
   - 함수 선언인 공개 컴포넌트는 모두 JSDoc이 있어야 한다(checker의 `getDocumentationComment`로 읽는다). 비어 있으면 `public component <이름> has no JSDoc` 오류다. `selectionDocPath(컴포넌트)`, 즉 `docs/components/<kebab-case 이름>.md`가 실제로 존재하는 컴포넌트는 JSDoc에 생성 영역 시작 표식(`<!-- canon:selection source=`로 시작해 `-->`로 끝나는 줄)과 끝 표식(`<!-- /canon:selection -->`)이 있어야 한다. 문서가 없는 컴포넌트는 표식을 요구하지 않는다. 영역 안 내용은 검사하지 않는다. 내용의 최신성은 6번이 맡는다. 이 주석은 `dist/index.d.ts`로 배포되어 소비자와 에이전트가 읽는 선택 기준이다.
9. **선택 주석 최신성** (`sync-comments.mjs --check`, `validateDocs` 밖에서 `pnpm test:docs`가 실행): 각 생성 영역이 `source` 문서의 `## 선택` 절과 같아야 한다.
   - 문서와 목록 형식은 [컴포넌트 제작 규칙](../../docs/maintainers/components/README.md#property-decisions)을 따른다.
   - 목록에는 한 줄짜리 `- ` 항목만 둔다. 다른 줄, 빈 목록, `*/`는 오류다.
   - 링크는 `[Name](./kebab-name.md)` 형식으로 쓴다. `Name`은 공개 값 export여야 하고 대상은 그 이름의 `selectionDocPath`와 일치해야 한다. 생성기는 이 링크를 `{@link Name}`으로 바꾼다.
   - `source`는 해당 컴포넌트의 `selectionDocPath`와 일치해야 한다. 표식을 하나도 찾지 못했거나 표식 쌍, 문서 또는 선택 목록이 빠졌으면 오류다.
- 검사 대상 경로나 필수 컴포넌트를 바꾸면 [검증기](validate.mjs)와 [fixture](validate.test.mjs)를 함께 갱신한다.
- `docs/foundations/properties.md`의 표 형식(unindented pipe table, `이름` 열)을 바꾸면 `readContractNames`가 읽지 못한다. 형식을 바꾸려면 검증기를 함께 바꾼다.
- 검증기의 `shortcut:` 주석은 의도된 단순화다(평면 YAML, 인라인 링크, pipe table, 한 줄 목록 항목).

### Testing Requirements
- 검증기만: `node scripts/docs/validate.mjs`(성공 시 `Docs validation passed`). `packages/react/src/index.ts`나 `docs/components/README.md`가 없으면 property coverage(8번)는 건너뛴다.
- 검증기 테스트: `node --test scripts/docs/validate.test.mjs`.
- 선택 주석: `pnpm sync:comments`(쓰기), `node scripts/docs/sync-comments.mjs --check`(검사, 성공 시 `Selection comments are up to date`), 테스트는 `node --test scripts/docs/sync-comments.test.mjs`.
- 둘 다 포함한 전체: `pnpm test:docs`.
- 테스트는 fixture(`DESIGN.md` 필수 행, `docs/*.md`, decisions)를 `mkdtemp`로 만들고 `t.after`에서 지운다. 검사 항목을 바꾸면 해당 오류 메시지를 확인하는 테스트를 추가한다.

### Common Patterns
- 오류는 `<상대 경로>: <메시지>` 문자열로 모으고 끝에서 한꺼번에 출력한다.
- 실제 저장소 대신 root를 인자로 받아 fixture에서 같은 코드를 재사용한다.

## Dependencies

### Internal
- `DESIGN.md`, `docs/**`(`docs/components/README.md`, `docs/foundations/properties.md`, `docs/components/<component>.md`), `apps/docs`(playground 모듈은 import해 실행한다), `packages/react/src/index.ts`, `packages/react/styles.css`, `packages/tokens/tokens/*.json`, `packages/tokens/scripts/build.js`(`cssPath`, `toKebab`을 import한다), 로컬 경로 검사 대상(`inputs.mjs`)(읽기 전용). git이 있으면 `git ls-files`를 실행한다.
- `packages/react/src/**/*.tsx` 중 테스트를 제외한 소스의 JSDoc 생성 영역만 다시 쓴다.

### External
- `typescript`(루트 devDependency, compiler API), Node 내장 `node:fs/promises`, `node:path`, `node:test`.

## Manual Notes

이 제목 아래의 내용은 사람이 작성하며 재생성 시 보존된다.
