# Sources

**Parent context:** `../AGENTS.md`
**Generated:** 2026-11-22 · **Updated:** 2026-11-22

## Purpose

루트 `Package.swift`가 빌드하는 Swift Package target의 소스다. 배치와 범위는 `docs/decisions/mobile-foundation.md`, 토큰 출력은 `docs/decisions/mobile-tokens.md`가 정한다. 지원 범위는 SwiftUI와 iOS 16 이상이다.

## Subdirectories

| Directory | Purpose |
|-----------|---------|
| `CanonTokens/` | 손으로 작성하는 진입점. `CanonTheme.swift`(`CanonTheme`, `EnvironmentValues.canonTheme`, `.canonTheme(tint:brand:shape:)`, 내부 `CanonDebug`), `CanonFonts.swift`(`CanonFonts.register()`), `CanonTextStyleModifier.swift`(`.canonTextStyle(_:)`, 내부 `CanonTextMetrics`), `CanonShadowModifier.swift`(`.canonShadow(_:in:)`). |
| `CanonUI/` | 컴포넌트 target. `CanonButtonTypes.swift`(`CanonButtonVariant`, `CanonIconButtonVariant`, `CanonButtonSize`, `CanonIconButtonShape`), `CanonButton.swift`, `CanonIconButton.swift`, `CanonButtonStyle.swift`(내부 색·치수 해석, `ButtonStyle`, spinner, pending 접근성), `CanonValidation.swift`, `CanonCheckbox.swift`, `CanonSwitch.swift`(`Toggle`과 Canon `ToggleStyle`), `CanonToggleStyle.swift`(Checkbox·Switch 색, 접근성 문구, 고정 문구 `Required`), `CanonPhosphorIcons.swift`(Phosphor bold `check`·`minus` path 문자열과 SVG path 해석기), `CanonFieldTypes.swift`(`CanonFieldSize`, `CanonTextFieldType`), `CanonTextField.swift`(field 색·치수, `type`별 입력 특성, 접근성 이름). `CanonUI/Resources/Phosphor-LICENSE.txt`는 Phosphor의 MIT 라이선스이고 `Package.swift`가 `.process("Resources")`로 넣는다. public signature와 DocC는 `docs/decisions/mobile-components/CanonUI.swift`와 `docs/components.md`의 iOS와 Android 절을 따른다. 토큰은 `CanonTheme` environment와 생성 토큰으로만 읽는다. |
| `CanonTokens/Generated/` | `packages/tokens/scripts/build-mobile.js`가 만드는 토큰 Swift 파일. 직접 고치지 않는다. |
| `CanonTokens/Resources/` | Pretendard 1.3.9 static OTF 네 개(`Pretendard-Regular`, `-Medium`, `-SemiBold`, `-Bold`)와 SIL OFL 1.1 `Pretendard-LICENSE.txt`. 배포 zip의 `public/static/`과 루트 `LICENSE.txt`를 수정 없이 넣었다. 파일 이름이 PostScript 이름과 같다. `Package.swift`가 `.process("Resources")`로 넣는다. |

`CanonTokens/`, `Generated/`, `Resources/`, `CanonUI/`의 설명도 이 파일에 쓴다. target 디렉터리에는 Swift 소스와 Pretendard resource만 둔다.

## For AI Agents

### Working In This Directory

- `CanonTokens/Generated/*.swift`는 커밋하는 생성 파일이다. SwiftPM 사용자는 Node를 실행하지 않고 git tag의 소스를 그대로 빌드한다. 토큰 JSON이나 `build-mobile.js`를 바꾸면 `pnpm --filter @canon/tokens build:mobile`로 다시 만든다.
- 공개 타입은 `CanonColors`, `CanonSpacing`, `CanonControl`, `CanonIcon`, `CanonBorder`, `CanonRadius`, `CanonShadow`(`CanonShadowLayer`), `CanonTypography`(`CanonTextStyle`)와 축 enum `CanonTint`, `CanonBrand`, `CanonShape`다. 프리미티브(`Primitive`)와 축 팔레트(`TintPalette`, `BrandPalette`)는 `internal`이다.
- semantic 색은 `CanonColors.light(tint:brand:)`, `CanonColors.dark(tint:brand:)`가 축 팔레트를 인자로 받아 만든다. CSS `var()` 별칭 체인과 같은 구조다.
- 손으로 작성하는 코드는 생성 파일과 섞지 않고 `CanonTokens/` 아래 `Generated/` 밖에 둔다.
- `EnvironmentValues.canonTheme`의 setter는 `internal`이다. 앱은 루트의 `.canonTheme(tint:brand:shape:)`로만 축을 정하고, 중첩 호출은 `CanonDebug.check`(기본 `assertionFailure`)로 알린다. light·dark는 사용하는 지점의 `colorScheme`으로 `theme.colors(_:)`가 고른다.
- Pretendard는 `CTFontManagerRegisterFontsForURL`로 process scope에 한 번 등록한다. `.canonTheme`와 `.canonTextStyle`이 부르고, `CanonTextStyle.font`만 쓰는 앱은 `CanonFonts.register()`를 직접 부른다.
- 행간과 자간 공식은 `docs/decisions/mobile-tokens.md`의 단위 변환 절이 정한다. `CanonTextMetrics`가 그 공식을 Dynamic Type 크기별로 계산한다. shadow의 `blur / 2` 배율은 임시값이다(같은 문서의 결과와 제약).

### Testing Requirements

- 신선도와 CSS 대조는 `packages/tokens/scripts/build-mobile.test.js`가 `pnpm test`에서 검사한다.
- 단위 테스트는 `Tests/CanonTokensTests/`(see `../Tests/AGENTS.md`)에 있다. `xcodebuild test -scheme Canon-Package -destination 'platform=iOS Simulator,name=<설치된 iPhone>'`로 실행한다.
- 컴파일 확인: `xcodebuild -scheme Canon-Package -destination 'generic/platform=iOS Simulator' build`. macOS 대상 `swift build`는 `Package.swift`가 iOS만 선언하므로 SwiftUI 가용성 오류가 난다.

## Dependencies

### External

- SwiftUI, UIKit(`UIFontMetrics`), Core Text(iOS 16 이상)
- Pretendard 1.3.9(SIL OFL 1.1, Reserved Font Name `Pretendard`)

## Manual Notes

이 제목 아래의 내용은 사람이 작성하며 재생성 시 보존된다.
