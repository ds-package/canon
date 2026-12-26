# scripts

**Parent context:** `../AGENTS.md`
**Generated:** 2026-11-22 · **Updated:** 2026-11-28

## Purpose
`tokens/*.json`을 Style Dictionary로 읽어 `dist/css/variables.css`와 `dist/tailwind/preset.js`를 만드는 빌드 스크립트, 같은 JSON으로 Swift·Kotlin 토큰 파일을 만드는 모바일 생성기, 그 산출물을 검증하는 테스트를 둔다.

## Key Files

| File | Description |
|------|-------------|
| `build.js` | `buildTokens({ source, outDir, StyleDictionary })`를 export한다. 직접 실행하면 `tokens/**/*.json`을 `dist/`로 빌드한다. `package.json`의 `./build` export이고 `files`에 포함되어 npm으로 배포된다. `canon eject`가 만드는 `canon/build.mjs`도 이것을 import한다. |
| `build-mobile.js` | `buildMobileTokens({ source, swiftDir, kotlinDir, version, StyleDictionary })`를 export한다. 직접 실행하면 `Sources/CanonTokens/Generated/*.swift`와 `android/canon-tokens/src/generated/kotlin/canon/tokens/*.kt`를 다시 쓴다. 두 플랫폼 파일을 모두 계산한 뒤에 쓰므로 생성 중 오류가 나면 아무 디렉터리도 바뀌지 않는다. 각 출력 디렉터리 바로 아래의 이전 `.swift`·`.kt`만 지운다. 이름은 `build.js`가 export하는 `cssPath`, `AXES`로 번역한다. 공개 그룹은 `semantic`, `spacing`, `radius`, `shadow`, `typography`와 치수 그룹 `control`, `icon`, `border`다. 프리미티브 `size`는 생성하지 않고, `shape`에서는 `radius`만 읽고 `corner`는 건너뛴다. 결정 정본은 `docs/decisions/mobile-tokens.md`다. npm에 배포하지 않는다. |
| `build-mobile.test.js` | 결정 3의 parity 검사. 임시 디렉터리에 다시 생성한 결과와 커밋된 파일의 바이트 비교, `dist/css/variables.css`의 `--semantic-*`, `--spacing-*`, `--radius-*`, `--shadow-*`, `--typography-*`와 Swift·Kotlin 공개 멤버의 1:1 대응, 모든 (scheme, tint, brand, shape) 조합에서 CSS `var()` 체인과 생성 리터럴의 값 일치, Dynamic Type text style 선택, 결정 4의 공개 타입 목록(`PUBLIC_TYPES`), 축 `of()`의 모드와 팔레트 대응, 시스템 다크 블록과 `[data-theme="dark"]`의 동일성. 생성 파일은 `.swift`·`.kt`만 읽는다. 공개 그룹을 늘리면 결정 4와 `PUBLIC_TYPES`를 함께 고친다. |
| `build.test.js` | 생성된 `dist/css/variables.css`와 `dist/index.mjs`를 검사한다. `status/<의미>/low·default·emphasis` 구조와 옛 대상별 토큰(`control/<의미>/solid`, `border/status-*`, `text/primary` 등)의 부재, overlay를 얹은 채움 위 라벨 대비 4.5:1, Figma와 맞춘 gray·blackAlpha 값, 「5. Values that differ from Figma」의 대비 예외 고정, 크기 토큰의 접두사 없는 경로와 shape 모드, 지원 면 위 글자 대비, warm tint의 알려진 AA 미달 하한, 포커스 테두리 3:1, 프리뷰의 현재 역할 이름, TypeScript 참조와 CSS 선언의 양방향 일치. |
| `generator.test.js` | `@canon/tokens/build`로 임시 소스를 빌드해 CSS 이름 충돌(`Duplicate CSS variable`), Tailwind 항목 덮어쓰기(`Duplicate Tailwind token`), `constructor`·`__proto__` 키 처리를 검사한다. |
| `watch.test.js` | 패키지를 임시 디렉터리에 복사해 `pnpm dev`를 띄우고, JSON 수정이 CSS·Tailwind에, TypeScript 수정이 `dist/index.*`에 반영되는지 본다. |

## For AI Agents

### Working In This Directory
- 이 디렉터리에서 npm으로 나가는 파일은 `build.js` 하나다(`files: "scripts/build.js"`). 다른 파일을 import하는 로컬 모듈을 `build.js`에 추가하면 배포본이 깨진다.
- `build.js`는 `cssPath`, `toKebab`, `AXES`를 export한다. `build-mobile.js`가 `cssPath`와 `AXES`를, `scripts/docs/validate.mjs`(CSS token 변수 존재 검사)가 이 export를 import하지만 `build.js`는 다른 로컬 파일을 import하지 않는다.
- CSS 변수명 규칙은 `build.js`에만 있다. `cssPath`가 `shape.<mode>` 접두사와 `semantic`/축의 모드 세그먼트를 제거하고, 마지막이 `default`인 `typography` 경로는 그 세그먼트를 제거한다. 모든 세그먼트는 kebab-case로 바뀐다.
- `:root`에는 프리미티브, typography, 축의 기본 모드, `semantic.light`가 들어간다. 축의 다른 모드는 `[data-<axis>="<mode>"]`, 다크는 `[data-theme="dark"]`와 `@media (prefers-color-scheme: dark)`의 `:root:not([data-theme="light"])`에 나온다. 테스트는 이 셀렉터 모양에 정규식으로 의존한다.
- Tailwind 프리셋은 `semantic.light`, `color`, `spacing`, 기본 `brand`·`shape`, `shadow`, `font`, `line-height`, `letter-spacing`만 담고 값은 `var(--...)`이다. `size`, `control.height`, `icon.size`, `border.width`는 CSS 변수로만 나온다.
- `*.test.js`는 `node --test scripts/*.test.js` glob으로 실행되므로 이 디렉터리에 `.test.js`가 아닌 파일은 테스트로 잡히지 않는다.

### Testing Requirements
- `pnpm --filter @canon/tokens test` (먼저 `pnpm build`를 실행한다. 테스트가 `dist/`를 읽는다.)
- 단일 파일: 빌드 뒤 `cd packages/tokens && node --test scripts/generator.test.js`.

### Common Patterns
- 테스트는 `node:test`와 `node:assert/strict`를 쓰고, 임시 파일은 `mkdtemp`로 만들어 `t.after`에서 지운다.
- 출력 비교는 생성 CSS를 정규식으로 파싱해 변수 값을 `var(--...)` 체인으로 풀어 계산한다.

## Dependencies

### External
- `style-dictionary` ^4.1.4, Node 내장 `fs`, `path`, `url`, `node:test`.

## Manual Notes

이 제목 아래의 내용은 사람이 작성하며 재생성 시 보존된다.
