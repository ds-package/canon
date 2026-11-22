# android

**Parent context:** `../AGENTS.md`
**Generated:** 2026-11-22 · **Updated:** 2026-11-22

## Purpose

Canon Android library의 독립 Gradle 빌드다. pnpm workspace(`packages/*`, `apps/*`)와 섞지 않으려고 `packages/` 밖에 둔다. 배치와 모듈 구조는 `docs/decisions/mobile-tokens.md` 결정 16, 지원 범위(Jetpack Compose, minSdk 26)는 `docs/decisions/mobile-foundation.md`가 정한다.

## Key Files

| File | Description |
|------|-------------|
| `gradlew`, `gradlew.bat`, `gradle/wrapper/` | Gradle 8.13 wrapper. Gradle 공식 배포본(`gradle wrapper --gradle-version 8.13`)이 만든 파일이고 CI가 `wrapper-validation`으로 jar를 확인한다. |
| `settings.gradle.kts` | 저장소 설정과 `:canon-tokens`, `:canon-ui` 모듈. |
| `build.gradle.kts` | Android Gradle Plugin 8.13.2, Kotlin과 Compose compiler plugin 2.2.21. AGP 8.13은 Gradle 8.13 이상이 필요하다. |
| `gradle.properties` | `android.useAndroidX=true`. |
| `canon-tokens/build.gradle.kts` | `src/generated/kotlin`을 main source set에 등록한다. `namespace = "canon.tokens"`, `compileSdk = 36`, `minSdk = 26`, Compose BOM `2025.08.00`(Compose UI 1.9). unit test는 JUnit 4다. |

## Subdirectories

| Directory | Purpose |
|-----------|---------|
| `canon-tokens/src/generated/kotlin/canon/tokens/` | `packages/tokens/scripts/build-mobile.js`가 만드는 토큰 Kotlin 파일. package는 `canon.tokens`다. `canon-tokens/build.gradle.kts`가 main source set에 등록한다. 직접 고치지 않는다. |
| `canon-tokens/src/main/kotlin/canon/tokens/` | 손으로 작성하는 진입점. `CanonTheme.kt`(`CanonTheme` composable과 accessor object, composition local, 내부 `canonColors`와 `canonDebugCheck`), `CanonFonts.kt`(내부 `Pretendard` `FontFamily`), `CanonShadowModifier.kt`(`Modifier.canonShadow`). |
| `canon-tokens/src/main/res/font/` | Pretendard 1.3.9 static OTF 네 개(`pretendard_regular`, `_medium`, `_semibold`, `_bold`). 배포 zip의 `public/static/`에서 이름만 바꾸고 내용은 수정하지 않았다. |
| `canon-tokens/src/main/resources/META-INF/pretendard/` | Pretendard의 SIL OFL 1.1 `LICENSE.txt`. AAR에 함께 들어간다. |
| `canon-ui/build.gradle.kts` | 컴포넌트 모듈. `namespace = "canon.ui"`, `api(project(":canon-tokens"))`, Compose `foundation`. JVM test는 JUnit 4, 기기 test는 `ui-test-junit4`와 `androidx.test:runner`다. |
| `canon-ui/src/main/kotlin/canon/ui/` | 컴포넌트. `CanonButtonTypes.kt`(`CanonButtonVariant`, `CanonIconButtonVariant`, `CanonButtonSize`, `CanonIconButtonShape`), `CanonButton.kt`(`CanonButton`, `CanonIconButton`), `CanonButtonStyle.kt`(내부 색·치수 해석, chrome, focus 외곽선, spinner, debug check), `CanonValidation.kt`, `CanonCheckbox.kt`, `CanonSwitch.kt`, `CanonToggleStyle.kt`(Checkbox·Switch 색, 필수 state description, Phosphor bold `check`·`minus` path 문자열의 `ImageVector`), `CanonFieldTypes.kt`, `CanonTextField.kt`(field 색·치수, `type`별 `KeyboardOptions` 병합, 접근성 이름). public signature와 KDoc은 `docs/decisions/mobile-components/CanonUI.kt`와 `docs/components.md`의 iOS와 Android 절을 따른다. |
| `canon-ui/src/main/resources/META-INF/phosphor/` | Checkbox 아이콘 path를 옮겨 온 Phosphor의 MIT `LICENSE.txt`. AAR에 함께 들어간다. |
| `canon-ui/src/test/kotlin/canon/ui/` | JVM unit test. variant 값, size 치수 토큰, debug check, 필수 state description, Phosphor path 해석을 값으로 검사한다. |
| `canon-ui/src/androidTest/kotlin/canon/ui/` | 에뮬레이터 test. 색 바인딩, click 차단·전환, description 탭이 상태를 바꾸지 않음, semantics(role, toggleable state, state description, error, 합친 text, content description), 터치 영역, 글꼴 배율, 렌더 픽셀을 검사한다. |
| `canon-tokens/src/test/kotlin/canon/tokens/` | JVM unit test. 테마 축 선택, 다크 선택, debug check, 폰트 매핑, typography 글꼴, shadow 층 순서를 Robolectric 없이 값으로 검사한다. |

## For AI Agents

### Working In This Directory

- `src/generated/kotlin/canon/tokens/*.kt`는 커밋하는 생성 파일이다. 토큰 JSON이나 `build-mobile.js`를 바꾸면 `pnpm --filter @canon/tokens build:mobile`로 다시 만든다.
- Kotlin package는 `canon.tokens`이고 생성 폴더와 손으로 쓰는 폴더 모두 디렉터리가 package와 일치한다. 생성기는 생성 폴더 바로 아래의 `.kt`만 지우고 다시 쓴다. Maven groupId를 정하면 `build-mobile.js`의 `KOTLIN_PACKAGE`, 출력 경로, `namespace`를 함께 바꾼다.
- 공개 타입은 `CanonColors`, `CanonSpacing`, `CanonControl`, `CanonIcon`, `CanonBorder`, `CanonRadius`, `CanonShadow`(`CanonShadowLayer`), `CanonTypography`(`TextStyle`)와 축 enum `CanonTint`, `CanonBrand`, `CanonShape`다. `Primitive`, `TintPalette`, `BrandPalette`, `lightColors`, `darkColors`는 `internal`이다.
- Canon은 `MaterialTheme`을 감싸거나 Material `ColorScheme`에 매핑하지 않는다(결정 8).
- 손으로 작성하는 코드는 생성 파일과 섞지 않고 `src/main/kotlin/canon/tokens/`에 둔다. 생성된 `CanonTypography`는 이 폴더의 내부 `Pretendard`를 참조한다.
- `CanonTheme`의 중첩 호출 검사(`canonDebugCheck`)는 소비 앱이 debuggable이면 예외를, 그 밖에는 `Log.w`만 남긴다. 검사 함수는 `canon-tokens` 내부이고 `:canon-ui`에는 공개하지 않는다. `:canon-ui`는 같은 규칙의 내부 `canonDebugCheck`를 따로 둔다.
- `:canon-ui`는 `CanonTheme.colors`, `CanonTheme.radius`와 생성 토큰 object만 읽는다. Material3에 의존하지 않는다(결정 8).
- Gradle wrapper를 바꿀 때는 Gradle 공식 배포본의 `gradle wrapper`로 다시 만든다.

### Testing Requirements

- 신선도와 CSS 대조는 `packages/tokens/scripts/build-mobile.test.js`가 `pnpm test`에서 검사한다.
- `./gradlew assembleDebug testDebugUnitTest`(`android/`에서). 기기 test는 에뮬레이터를 켠 뒤 `./gradlew :canon-ui:connectedDebugAndroidTest`다. `ANDROID_HOME` 또는 `local.properties`의 `sdk.dir`이 필요하다. CI는 `.github/workflows/android.yml`이다.

## Dependencies

### External

- Android Gradle Plugin, Kotlin Android, Kotlin Compose compiler plugin
- Compose BOM의 `runtime`, `ui`, `ui-graphics`, `ui-text`, `ui-unit`(api)과 `foundation`(implementation, `isSystemInDarkTheme`)
- JUnit 4.13.2(test)
- Pretendard 1.3.9(SIL OFL 1.1, Reserved Font Name `Pretendard`)

## Manual Notes

이 제목 아래의 내용은 사람이 작성하며 재생성 시 보존된다.
