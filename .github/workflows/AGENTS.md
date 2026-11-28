# workflows

**Parent context:** `../AGENTS.md`
**Generated:** 2026-11-22 · **Updated:** 2026-11-22

## Purpose
GitHub Actions 워크플로 다섯 개를 담는다. PR과 main push의 전체 검증(`ci.yml`), Swift Package의 iOS Simulator 빌드와 테스트(`ios.yml`), Android Gradle 빌드와 테스트(`android.yml`), main push마다 문서 사이트를 GitHub Pages로 배포(`docs.yml`), changesets로 버전 PR 생성과 npm 배포(`release.yml`)를 맡는다.

## Key Files

| File | Description |
|------|-------------|
| `ci.yml` | `CI`. `main` 대상 PR과 `main` push에서 `ubuntu-latest`로 `pnpm install --frozen-lockfile` 후 `pnpm check`를 실행한다. PR에서는 그 전에 changeset 검사를 실행한다. checkout은 `fetch-depth: 0`이다. |
| `docs.yml` | `Docs`. `main` push와 수동 실행(`workflow_dispatch`)에서 `pnpm --filter @canon/docs... build` 후 `apps/docs/out`을 Pages artifact로 올려 배포한다. 권한은 `contents: read`, `pages: write`, `id-token: write`이고 `concurrency` 그룹 `pages`는 진행 중인 실행을 취소한다. |
| `ios.yml` | `iOS`. `main` 대상 PR과 `main` push 중 `Package.swift`, `Sources/**`, `Tests/**`, `packages/tokens/**`, `ios.yml`이 바뀐 경우에만 `macos-latest`에서 `xcodebuild -scheme Canon-Package -destination 'generic/platform=iOS Simulator' SWIFT_TREAT_WARNINGS_AS_ERRORS=YES build`를 실행하고, `xcrun simctl list devices available -j`에서 고른 첫 iPhone simulator로 `xcodebuild test`를 실행한다. 권한은 `contents: read`이고 `concurrency` 그룹 `ios-<ref>`는 진행 중인 실행을 취소한다. scheme `Canon-Package`는 SwiftPM이 product가 둘 이상일 때 만드는 전체 scheme이고 두 test target을 모두 실행한다. pnpm과 Node를 설치하지 않는다. 생성 Swift 파일은 커밋되어 있고 신선도는 `ci.yml`의 `pnpm check`가 검사한다. |
| `android.yml` | `Android`. `main` 대상 PR과 `main` push 중 `android/**`, `packages/tokens/**`, `android.yml`이 바뀐 경우에만 `ubuntu-latest`에서 `gradle/actions/wrapper-validation@v4`로 wrapper jar를 확인하고, `actions/setup-java@v4`(temurin 17) 뒤 `android/`에서 `./gradlew --no-daemon assembleDebug testDebugUnitTest :canon-ui:assembleDebugAndroidTest`를 실행한다. 에뮬레이터가 필요한 `connectedDebugAndroidTest`는 CI에서 실행하지 않고 컴파일만 확인한다. pnpm과 Node를 설치하지 않는다. |
| `release.yml` | `Release`. `main` push에서 `changesets/action@v1`을 `version: pnpm run version`, `publish: pnpm release`로 실행한다. `pnpm run version`은 `changeset version` 뒤 `build-mobile.js`로 모바일 생성 파일 머리말의 `@canon/tokens` 버전을 다시 쓴다. changeset이 있으면 `chore: version packages` PR을 만들고, 버전 PR이 머지되면 `pnpm release`(`pnpm check && changeset publish`)로 배포한다. 권한은 `contents: write`, `pull-requests: write`다. |

## For AI Agents

### Working In This Directory
- `ci.yml`, `docs.yml`, `release.yml`은 모두 pnpm 10(`pnpm/action-setup@v4`), Node 20(`actions/setup-node@v4`, pnpm 캐시)을 쓴다. 루트 `package.json`의 `engines`는 `node >=20.9.0`, `pnpm >=9.0.0`이다. 버전을 바꿀 때는 세 파일을 함께 고친다. `ios.yml`은 pnpm과 Node를 쓰지 않는다.
- `ci.yml`과 `release.yml`의 검증은 모두 `pnpm check`(`pnpm test && pnpm test:docs && pnpm typecheck`)다. `docs.yml`은 `pnpm check`를 실행하지 않고 빌드만 하므로, 문서 검증기를 통과하지 못한 `main`도 Pages에는 배포될 수 있다.
- `docs.yml`이 올리는 경로 `apps/docs/out`은 `apps/docs/next.config.mjs`의 `output: 'export'` 결과다. 이 설정이나 `basePath`(`/canon`)를 바꾸면 워크플로 경로도 확인한다.
- `release.yml`에 필요한 시크릿은 `NPM_TOKEN`(`NODE_AUTH_TOKEN`으로 전달)이며 `GITHUB_TOKEN`은 자동 제공된다. npm registry는 `https://registry.npmjs.org`다.
- 세 워크플로가 모두 `main` push에서 동시에 시작한다. `ci.yml`과 `docs.yml`에는 서로 의존하는 `needs`가 없다.
<<<<<<< HEAD
- `ci.yml`의 `Require a changeset for package changes` 단계는 `pull_request`에서만 실행한다. 이 저장소의 changesets version PR(head branch `changeset-release/`, 같은 저장소)은 changeset을 소비하므로 건너뛰고, fork의 같은 이름 브랜치는 건너뛰지 않는다. `git diff origin/<base>...HEAD`로 배포 대상 변경을 본다. 대상은 `packages/`와 `@canon/tokens`의 모바일 생성물 `Package.swift`, `Sources/`, `android/`이고, 모든 `AGENTS.md`, `packages/**/*.test.*`, `packages/**/__tests__/**`, `android/**/src/test/**`, `android/gradle/**`, `android/gradlew*`는 제외한다. `git diff --quiet`의 종료 코드 0은 변경 없음, 1은 변경 있음이고, 그 밖의 값(base를 찾지 못한 128 등)은 오류로 실패시킨다. 변경이 있으면 같은 범위에 새로 추가된(`--diff-filter=A`) `.changeset/*.md`(`README.md` 제외)가 있어야 하고, 기존 changeset 수정만으로는 통과하지 않는다. 없으면 `::error::`와 함께 실패한다. 모바일 생성물은 tokens 변경과 함께 바뀌므로 tokens changeset이 같이 있는 것이 정상이다. merge base를 찾으려고 checkout이 `fetch-depth: 0`이다. `pnpm changeset status`는 private `apps/docs` 변경도 요구할 수 있어 쓰지 않았다.
- `ios.yml`은 `paths` 필터를 쓰려고 `ci.yml`과 분리했다. `ci.yml`에 필터를 걸면 `pnpm check` job도 같이 걸러진다. runner 이미지와 Xcode 버전은 아직 정하지 않았다(`macos-latest` 기본값). 로컬에서는 같은 `xcodebuild` 명령으로 확인한다. Android Gradle 빌드 CI는 Gradle wrapper가 없어 아직 없다.
=======
- `ci.yml`의 `Require a changeset for package changes` 단계는 `pull_request`에서만, head branch가 `changeset-release/`로 시작하지 않을 때(changesets version PR은 changeset을 소비한다) 실행한다. `git diff origin/<base>...HEAD`로 배포 대상 변경을 본다. 대상은 `packages/`와 `@canon/tokens`의 모바일 생성물 `Package.swift`, `Sources/`, `android/`이고, `packages/**/AGENTS.md`, `packages/**/*.test.*`, `packages/**/__tests__/**`는 제외한다. 변경이 있으면 같은 범위에 새로 추가된(`--diff-filter=A`) `.changeset/*.md`(`README.md` 제외)가 있어야 하고, 기존 changeset 수정만으로는 통과하지 않는다. 없으면 `::error::`와 함께 실패한다. 모바일 생성물은 tokens 변경과 함께 바뀌므로 tokens changeset이 같이 있는 것이 정상이다. merge base를 찾으려고 checkout이 `fetch-depth: 0`이다. `pnpm changeset status`는 private `apps/docs` 변경도 요구할 수 있어 쓰지 않았다.
- `ios.yml`은 `paths` 필터를 쓰려고 `ci.yml`과 분리했다. `ci.yml`에 필터를 걸면 `pnpm check` job도 같이 걸러진다. runner 이미지와 Xcode 버전은 아직 정하지 않았다(`macos-latest` 기본값). 로컬에서는 같은 `xcodebuild` 명령으로 확인한다. `android.yml`도 같은 이유로 분리했고, Android SDK는 runner 이미지에 설치된 것을 쓴다.
>>>>>>> 664c0b7 (feat(tokens): add the mobile CanonTheme entry points and bundle Pretendard)
- 로컬에서 워크플로를 실행할 수 없다. 변경은 YAML 문법과 위 경로·스크립트 이름이 루트 `package.json`에 있는지로만 확인한다.

### Testing Requirements
- 워크플로 자체를 검증하는 테스트는 없다. changeset 단계의 shell은 임시 git 저장소에서 `BASE_REF=origin/main bash`로 직접 실행해 확인할 수 있다. 워크플로가 호출하는 `pnpm check`, `pnpm --filter @canon/docs... build`를 로컬에서 실행해 확인한다.

### Common Patterns
- 모든 job이 `actions/checkout@v4` → pnpm 설정 → Node 설정 → `pnpm install --frozen-lockfile` 순서다. 락파일을 바꾸면 CI가 실패하므로 의존성 변경은 `pnpm-lock.yaml`과 함께 커밋한다.

## Dependencies

### Internal
- 루트 `package.json`의 `check`, `release` 스크립트, `apps/docs`, `.changeset/`.

### External
- GitHub Actions: `actions/checkout@v4`, `pnpm/action-setup@v4`, `actions/setup-node@v4`, `actions/configure-pages@v5`, `actions/upload-pages-artifact@v4`, `actions/deploy-pages@v4`, `changesets/action@v1`, `actions/setup-java@v4`, `gradle/actions/wrapper-validation@v4`.

## Manual Notes

이 제목 아래의 내용은 사람이 작성하며 재생성 시 보존된다.
