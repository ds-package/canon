# Tests

**Parent context:** `../AGENTS.md`
**Generated:** 2026-11-22 · **Updated:** 2026-11-22

## Purpose

루트 `Package.swift`의 Swift test target 소스다. 소스 target은 `../Sources/`(see `../Sources/AGENTS.md`)에 있다.

## Subdirectories

| Directory | Purpose |
|-----------|---------|
| `CanonUITests/` | `CanonUI`의 XCTest. variant 색 바인딩, `ImageRenderer` 픽셀 검사(variant 채움과 테두리 없는 secondary, light·dark, disabled, size별 보이는 높이와 44pt 터치 영역, IconButton 기본 secondary·quiet·정사각·원, Dynamic Type, shape 축, pending), debug assertion 조건을 검사한다. |
| `CanonUITests/CanonToggleTests.swift`, `TestSupport.swift` | Checkbox·Switch 색, 접근성 문구, Phosphor path 기하, 렌더 픽셀, Dynamic Type, `UIHostingController` 접근성 요소(label, value, hint, switch 값, control 행 높이의 접근성 frame)를 검사한다. `TestSupport.swift`는 픽셀 읽기 도우미다. |
| `CanonUITests/CanonTextFieldTests.swift` | TextField 색, `type`별 입력 특성, 렌더 픽셀(입력 상자 여백), `UIHostingController`의 `UITextField` 속성(textContentType, returnKeyType, keyboard, 자동 수정, 대문자화, placeholder 색)과 `.focused` 전달을 검사한다. `ImageRenderer`는 UIKit 입력 자리를 대체 색으로 그리므로 입력 안쪽 픽셀은 읽지 않는다. |
| `CanonTokensTests/` | `CanonTokens`의 XCTest. 테마 축 선택, appearance별 색 선택, environment 기본값과 전달, 중첩 `.canonTheme` 검사, Pretendard 등록과 PostScript 이름, Dynamic Type별 행 높이·자간, modifier 렌더링을 검사한다. |

## For AI Agents

### Working In This Directory

- `@testable import`로 내부 값(`CanonTheme.init`, `CanonColors.light(tint:brand:)`, `CanonTextMetrics`, `CanonDebug.failureHandler`)을 직접 검사한다. debug assertion은 `CanonDebug.failureHandler`를 바꿔 기록하고 `tearDown`에서 되돌린다.
- view는 `ImageRenderer`로 렌더링해 `body`를 평가한다. `ImageRenderer`는 `accessibilityFocused`가 붙은 view를 그리지 못하므로(`uiImage`가 `nil`), `CanonButton`은 VoiceOver가 켜졌을 때만 focus를 추적한다. 앱 host 없이 simulator의 xctest에서 돈다.

### Testing Requirements

- `xcodebuild test -scheme Canon-Package -destination 'platform=iOS Simulator,name=<설치된 iPhone>,OS=<runtime>'`. 설치된 기기는 `xcrun simctl list devices available`로 확인한다. Xcode가 지원하지 않는 runtime의 기기는 destination으로 고를 수 없다.
- macOS 대상 `swift test`는 `Package.swift`가 iOS만 선언하므로 쓰지 않는다.

## Dependencies

### External

- XCTest, SwiftUI, UIKit

## Manual Notes

이 제목 아래의 내용은 사람이 작성하며 재생성 시 보존된다.
