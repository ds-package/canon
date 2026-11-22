# android

**Parent context:** `../AGENTS.md`
**Generated:** 2026-11-22 · **Updated:** 2026-11-22

## Purpose

Canon Android library의 독립 Gradle 빌드다. pnpm workspace(`packages/*`, `apps/*`)와 섞지 않으려고 `packages/` 밖에 둔다. 배치와 모듈 구조는 `docs/decisions/mobile-tokens.md` 결정 16, 지원 범위(Jetpack Compose, minSdk 26)는 `docs/decisions/mobile-foundation.md`가 정한다.

## Key Files

| File | Description |
|------|-------------|
| `settings.gradle.kts` | 저장소 설정과 `:canon-tokens` 모듈. 컴포넌트 모듈 `:canon-ui`는 이후 추가한다. |
| `build.gradle.kts` | Android Gradle Plugin과 Kotlin, Compose compiler plugin 버전. |
| `gradle.properties` | `android.useAndroidX=true`. |
| `canon-tokens/build.gradle.kts` | `src/generated/kotlin`을 main source set에 등록한다. `namespace = "canon.tokens"`, `compileSdk = 36`, `minSdk = 26`, Compose BOM `2025.08.00`(Compose UI 1.9). |

## Subdirectories

| Directory | Purpose |
|-----------|---------|
| `canon-tokens/src/generated/kotlin/canon/tokens/` | `packages/tokens/scripts/build-mobile.js`가 만드는 토큰 Kotlin 파일. package는 `canon.tokens`다. `canon-tokens/build.gradle.kts`가 main source set에 등록한다. 직접 고치지 않는다. |
| `canon-tokens/src/main/kotlin/canon/tokens/` | 손으로 작성하는 `CanonTheme` 등의 자리. 아직 파일이 없어 디렉터리도 없다. |

## For AI Agents

### Working In This Directory

- `src/generated/kotlin/canon/tokens/*.kt`는 커밋하는 생성 파일이다. 토큰 JSON이나 `build-mobile.js`를 바꾸면 `pnpm --filter @canon/tokens build:mobile`로 다시 만든다.
- Kotlin package는 `canon.tokens`이고 생성 폴더와 손으로 쓰는 폴더 모두 디렉터리가 package와 일치한다. 생성기는 생성 폴더 바로 아래의 `.kt`만 지우고 다시 쓴다. Maven groupId를 정하면 `build-mobile.js`의 `KOTLIN_PACKAGE`, 출력 경로, `namespace`를 함께 바꾼다.
- 공개 타입은 `CanonColors`, `CanonSpacing`, `CanonRadius`, `CanonShadow`(`CanonShadowLayer`), `CanonTypography`(`TextStyle`)와 축 enum `CanonTint`, `CanonBrand`, `CanonShape`다. `Primitive`, `TintPalette`, `BrandPalette`, `lightColors`, `darkColors`는 `internal`이다.
- Canon은 `MaterialTheme`을 감싸거나 Material `ColorScheme`에 매핑하지 않는다(결정 8).
- `CanonTheme` composable, composition local, Pretendard `res/font/`, shadow modifier는 손으로 작성하는 코드이고 아직 없다. 생성 파일과 섞지 않고 `src/main/kotlin/canon/tokens/`에 둔다.
- Gradle wrapper는 아직 없다. wrapper jar를 추가할 때는 Gradle 공식 배포본을 쓴다.

### Testing Requirements

- 신선도와 CSS 대조는 `packages/tokens/scripts/build-mobile.test.js`가 `pnpm test`에서 검사한다.
- Gradle 빌드는 아직 CI에 없다.

## Dependencies

### External

- Android Gradle Plugin, Kotlin Android, Kotlin Compose compiler plugin
- Compose BOM의 `runtime`, `ui-graphics`, `ui-text`, `ui-unit`

## Manual Notes

이 제목 아래의 내용은 사람이 작성하며 재생성 시 보존된다.
