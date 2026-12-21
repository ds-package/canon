# agent-usage

**Parent context:** `../../AGENTS.md`
**Generated:** 2026-11-22 · **Updated:** 2026-12-21

## Purpose

AI coding agent가 Canon을 실제로 맞게 쓰는지 재는 eval 도구와 결과다. 저장소 복사본마다 agent 하나를 돌리고, 결과를 타입 검사·`pnpm check`·사전에 정한 단언으로 채점한다. 과제는 세 갈래다.

- **화면 과제(`tasks/screens.txt`):** Canon을 언급하지 않는 한국어 제품 요청 6개를 `apps/sample-app`에 구현한다. 발견(Canon을 찾아 쓰는가), 컴포넌트 선택, native control·하드코딩 색 여부를 본다.
- **화면 과제 세트 B(`tasks/screens-b.txt`):** 한국어 5개와 영어 1개. legacy 화면 이전, 규칙 위반 수정, Canon에 없는 기능(알림) 처리, `null` 미선택·빈 값 같은 prop 세부, 삭제 확인 창, 영어 요청을 본다. 단언마다 `docs/` 근거 문장의 파일:행을 주석으로 단다.
- **Badge 과제(`tasks/badge.txt`):** 새 컴포넌트를 저장소 규칙대로 추가한다. `pnpm check`와, 검사가 강제하지 않는 규칙(후보 prop 처리, semantic 토큰, changeset, 문서)을 본다.

## Key Files

| File | Description |
|------|-------------|
| `tasks/screens.txt`, `tasks/screens-prompt.txt` | 화면 과제 본문과 agent 프롬프트 틀. `<RUN_DIR>`에 복사본 경로를 넣는다. |
| `tasks/screens-b.txt` | 화면 과제 세트 B 본문. 프롬프트 틀은 `tasks/screens-prompt.txt`를 그대로 쓴다. |
| `tasks/badge.txt` | Badge 과제 프롬프트 틀. `<RUN_DIR>`, `<PNPM_SHIM_DIR>`를 채운다. |
| `tools/make_run.py` | `make_run.py <설치된 저장소 복사본> <실행 디렉터리> use\|use-b\|build`. 파일을 복사하고 `node_modules`를 APFS clone(`cp -c`)으로 넣는다. `use`는 `apps/sample-app` fixture를 추가한다. `use-b`는 여기에 `fixtures/legacy/*.tsx`를 `apps/sample-app/src/legacy/`로 복사한다. 실행 디렉터리가 복사본 안에 있거나 복사본을 담으면 거부하고, 이미 있는 실행 디렉터리는 이 도구가 만든 표식 `.eval-run`이 있을 때만 지운다. 종류는 argparse가 검증한다. |
| `tools/grade_use.py` | 화면 과제 채점기 v2. `grade_use.py <실행 디렉터리들의 상위 폴더> <결과 json>`. |
| `tools/grade_use_b.py` | 세트 B 채점기 v2. 결과를 본 뒤 `o.select`, `o.selectClears`, `p.cancelClose`를 완화한 버전이다. 구조는 `grade_use.py` v2와 같고 SCREENS·RUBRIC이 다르며, `legacy/`는 채점하지 않고 `g.compiles`(tsc 통과)를 단언에 넣는다. 사용법은 `grade_use.py`와 같다. 단언 옆 근거 주석은 행 번호 대신 문서 경로, 「절 이름」, 문장 앞부분으로 쓴다. |
| `tools/grade_use_b_v1.py` | 세트 B 채점기 v1. 실행 전에 정한 기준이며 비교를 위해 보존한다. |
| `tools/grade_use_v1.py` | 기준선 첫 채점에 쓴 v1. 주석 안 단어와 `map` 렌더링을 오탐했다. 비교를 위해 보존한다. |
| `tools/grade_build.py` | Badge 과제 채점기. `grade_build.py <실행 디렉터리들의 상위 폴더> <pnpm shim 디렉터리> <결과 json>`. 복사본마다 `pnpm check`를 다시 돌린다. |
| `reference/screens/*.tsx` | 화면 과제 참조 해답. 채점기가 만점을 주는지 확인하는 기준이다. |
| `fixtures/legacy/*.tsx` | 세트 B 입력. `AccountSettings`는 native control 화면, `CheckoutPanel`은 `@canon/react`를 규칙과 다르게 쓴 화면이다. 둘 다 tsc를 통과해야 한다. |
| `reference/screens-b/*.tsx` | 세트 B 참조 해답. |
| `results/baseline/` | 2026-11-22 기준선(개선 전). 화면 과제 15회와 Badge 과제 8회의 채점 JSON. |
| `results/remeasure/` | 2026-11-22 개선 후 재측정. 세트 A(use 15, build 8)와 세트 B(개선 전 6, 개선 후 6)의 채점 JSON과 `summary.md`(조건, 결과, 해석). |

참조 해답은 2026-11-22 당시 `@canon/react` API(Button과 IconButton의 `variant`: `primary`, `secondary`, `quiet`, `destructive`)를 따른다. 참조 해답의 CSS 변수는 당시 토큰 이름(`--spacing-200`, `--semantic-text-default`)을 쓴다.

과제, 채점기, 근거 주석은 2026-11-23 문서 재구성(#20) 이전의 문서를 기준으로 한다. `docs/components.md`, `docs/<component>.md` 같은 경로와 Checkbox, Dialog, NumberField, RadioGroup, Select, Switch, TextArea, TextField 문서는 지금 저장소에 없다. IconButton은 이제 `destructive`를 받지 않고 기본값은 `secondary`다. 결과는 채점 JSON과 요약만 당시 기록으로 보존한다. agent가 만든 결과물(`.tsx`, `.css`, diff)은 옛 API와 문서 경로를 따라 지금 사용법으로 오해할 수 있어 저장소에 두지 않는다. 다시 측정하기 전에 `tools/grade_build.py`(`docs/components.md`를 읽는다)와 `tools/grade_use*.py`의 근거 주석을 `docs/foundations/properties.md`, `docs/components/`에 맞추고, 참조 해답이 만점을 받는지 확인한다. #21 이후 React 컴포넌트는 `packages/react/src/components/<kebab-name>/`에 있고 CSS는 컴포넌트별 파일로 나뉘었으므로 `grade_build.py`가 읽는 `src/Badge.tsx`, `src/Badge.test.tsx`, `styles.css`의 `.canon-badge` 규칙 위치도 함께 고친다. 2026-12-21부터 `@canon/react`에 Badge가 있으므로 Badge 과제는 아직 없는 다른 컴포넌트로 바꾸거나 Badge를 뺀 기준 commit에서 돌린다.

## For AI Agents

### Working In This Directory

- 이 디렉터리는 pnpm workspace가 아니고 `pnpm check`가 실행하지 않는다. 안의 `.tsx`는 채점 대상 자료이며 저장소 빌드에 포함되지 않는다.
- 채점기를 바꾸면 `reference/screens`로 만점이 나오는지 먼저 확인하고, 일부러 틀린 해답으로 실패하는지도 확인한다. 바꾼 뒤에는 이전 버전을 `_v<n>`으로 남기고 결과 JSON도 버전별로 둔다.
- 결과를 본 뒤 채점 기준을 바꿨다면 그 사실과 이유를 결과와 함께 기록한다. 기준선과 재측정은 같은 채점기 버전으로 비교한다.
- 실행 복사본은 저장소 밖(scratch 디렉터리)에 만든다. 이 디렉터리에 복사본을 만들지 않는다.
- registry 접근이 제한되거나 의존성을 바로 설치할 수 없는 환경에서는 설치된 복사본(예: `apps/docs`의 `next`만 설치 가능한 버전으로 낮춘 scratch 복사본)을 `make_run.py`의 첫 인자로 쓴다. `grade_build.py`는 호출한 셸의 환경 변수를 그대로 물려받고 pnpm shim 디렉터리만 `PATH` 앞에 둔다. 인증서 같은 환경 설정은 실행하는 사람이 셸에서 정한다.
- `tasks/badge.txt`의 셸 설정 줄은 2026-11-22 공개 전 정리에서 이 머신의 인증서 경로를 지우고 일반 문장으로 바꿨다. `<PNPM_SHIM_DIR>` 자리표시자의 뜻은 같다. `results/`의 Badge 결과는 바꾸기 전 문장으로 실행한 것이다.

### Testing Requirements

- 채점기 자체 검증: `make_run.py`로 `use` 복사본을 만들고 `reference/screens`를 `apps/sample-app/src/screens`에 넣은 뒤 `grade_use.py`를 돌려 27/27을 확인한다.
- 세트 B: `make_run.py ... use-b`로 만든 복사본에 `reference/screens-b`를 넣고 `grade_use_b.py`로 43/43을 확인한다. legacy 파일을 그대로 화면으로 복사한 해답 같은 음성 대조가 실패하는지도 본다.

### Common Patterns

- 단언에는 층을 붙인다: D(발견), W(쓸지 말지 판단), S(시그니처 수준 사용), H(위생: native control, 하드코딩 색, semantic 토큰).
- agent가 읽은 파일은 agent의 자기 보고다. 궤적 로그로 확인하지 않았다는 점을 결과에 적는다.

## Dependencies

### Internal

- `packages/react` 빌드 산출물(`dist`), `docs/`, 저장소의 AGENTS.md. 측정 대상이다.

### External

- Python 3(표준 라이브러리만), Node와 저장소의 TypeScript, macOS APFS(`cp -c`).

## Manual Notes

이 제목 아래의 내용은 사람이 작성하며 재생성 시 보존된다.
