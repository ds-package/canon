# Sources

**Parent context:** `../AGENTS.md`
**Generated:** 2026-11-22 · **Updated:** 2026-11-22

## Purpose

루트 `Package.swift`가 빌드하는 Swift Package target의 소스다. 배치와 범위는 `docs/decisions/mobile-foundation.md`, 토큰 출력은 `docs/decisions/mobile-tokens.md`가 정한다. 지원 범위는 SwiftUI와 iOS 16 이상이다.

## Subdirectories

| Directory | Purpose |
|-----------|---------|
| `CanonTokens/Generated/` | `packages/tokens/scripts/build-mobile.js`가 만드는 토큰 Swift 파일. 직접 고치지 않는다. |

`CanonTokens/`와 `Generated/`의 설명도 이 파일에 쓴다. target 디렉터리에는 Swift 소스와 이후 Pretendard resource만 둔다.

## For AI Agents

### Working In This Directory

- `CanonTokens/Generated/*.swift`는 커밋하는 생성 파일이다. SwiftPM 사용자는 Node를 실행하지 않고 git tag의 소스를 그대로 빌드한다. 토큰 JSON이나 `build-mobile.js`를 바꾸면 `pnpm --filter @canon/tokens build:mobile`로 다시 만든다.
- 공개 타입은 `CanonColors`, `CanonSpacing`, `CanonRadius`, `CanonShadow`(`CanonShadowLayer`), `CanonTypography`(`CanonTextStyle`)와 축 enum `CanonTint`, `CanonBrand`, `CanonShape`다. 프리미티브(`Primitive`)와 축 팔레트(`TintPalette`, `BrandPalette`)는 `internal`이다.
- semantic 색은 `CanonColors.light(tint:brand:)`, `CanonColors.dark(tint:brand:)`가 축 팔레트를 인자로 받아 만든다. CSS `var()` 별칭 체인과 같은 구조다.
- `CanonTheme`, environment key, Pretendard 등록, text style·shadow modifier는 손으로 작성하는 코드이고 아직 없다. 생성 파일과 섞지 않고 `CanonTokens/` 아래 `Generated/` 밖에 둔다.

### Testing Requirements

- 신선도와 CSS 대조는 `packages/tokens/scripts/build-mobile.test.js`가 `pnpm test`에서 검사한다.
- 컴파일 확인: `xcodebuild -scheme Canon -destination 'generic/platform=iOS Simulator' build`. macOS 대상 `swift build`는 `Package.swift`가 iOS만 선언하므로 SwiftUI 가용성 오류가 난다.

## Dependencies

### External

- SwiftUI(iOS 16 이상)

## Manual Notes

이 제목 아래의 내용은 사람이 작성하며 재생성 시 보존된다.
