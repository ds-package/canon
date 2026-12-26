---
id: mobile-tokens
status: adopted
verified: 2026-11-22
navigation: architecture
navigationOrder: 5
---
# Mobile tokens

## 맥락

[Mobile foundation](./mobile-foundation.md)의 결정 7은 모바일 토큰 출력을 컴포넌트 구현보다 먼저 정한다. 같은 문서의 결과와 제약은 이 결정이 Swift와 Kotlin 출력 형식, pt·dp·sp 단위와 행간·자간 변환, 다크 appearance, brand·tint 테마 전달, shadow와 elevation 대응, Pretendard 번들링과 Dynamic Type 스케일 곡선을 다루도록 요구한다.

현재 토큰 정본은 `packages/tokens/tokens/*.json` 12개다. [`build.js`](../../packages/tokens/scripts/build.js)는 Style Dictionary 4로 이 JSON을 읽어 CSS 변수와 Tailwind 프리셋을 만든다. CSS 이름은 `cssPath`가 정한다. `semantic`과 축(`tint`, `brand`)의 모드 세그먼트, `shape.<mode>` 접두사, `typography` 경로 끝의 `default`를 빼고 kebab-case로 잇는다. 그래서 `semantic.light.surface.default`의 별칭 `{tint.cool.surface.default}`는 `var(--tint-surface-default)`가 되고, `[data-tint="warm"]`가 그 변수를 바꾸면 semantic 값도 따라 바뀐다. 축 전환은 이 별칭 체인에 의존한다. 모바일 출력도 별칭을 처음부터 끝까지 풀어 버리지 않고 이 체인을 보존해야 한다.

현재 토큰의 사실:

- `semantic.light`와 `semantic.dark`는 같은 51개 경로를 가진다. 축 참조는 light가 `tint.cool.*`와 `brand.default.*`, dark가 `brand.default.*`뿐이다. 둘 다 `status.informative.default` → `{color.blue.600}`처럼 프리미티브 `color.*`도 직접 참조한다. 토큰 JSON에서 dark의 cool과 warm은 같은 중립색을 쓴다.
- 색 값은 `#dc1727` 같은 hex와 `rgba(220, 23, 39, 0.08)` 같은 rgba다.
- `typography.*`는 29개 합성 스타일이다. `fontSize`와 `lineHeight`는 px이고 `letterSpacing`은 em(`letter-spacing.tight` = `-0.02em`)이다.
- `shadow.*`는 CSS `box-shadow` 문자열이고, 여러 층과 음수 spread(`shadow.md`의 `-1px`)를 가진다.
- `packages/react/styles.css`는 `semantic` 색, `spacing`, `radius`, `typography`, `shadow`(`shadow.sm`, `shadow.lg`, `shadow.xl`)와 크기 토큰 `control.height`, `icon.size`, `border.width`를 소비하고 프리미티브 색을 직접 쓰지 않는다.

token 이름을 public prop으로 만들지 않는다. prop은 [Component Properties](../foundations/properties.md)의 공통 의미만 드러낸다. 컴포넌트는 토큰을 내부에서만 소비한다. 컴포넌트 API는 별도 결정 문서가 다룬다.

## 결정

| # | 질문 | 결정 |
| --- | --- | --- |
| 1 | 생성 도구 | 같은 Style Dictionary 4와 같은 `tokens/**/*.json`을 쓰는 모바일 전용 진입점 `packages/tokens/scripts/build-mobile.js`를 추가한다. 이름 규칙은 `build.js`가 export하는 `cssPath`와 `AXES`를 import해 재사용한다. npm에 배포되는 `buildTokens`의 platform 목록에는 모바일을 넣지 않는다. |
| 2 | 출력 위치와 커밋 | Swift는 루트 `Package.swift`의 `CanonTokens` target 아래 `Sources/CanonTokens/Generated/`에, Kotlin은 `android/canon-tokens/src/generated/kotlin/canon/tokens/`에 쓴다(결정 16). 생성 파일은 커밋한다. 파일 첫 줄에 생성 경고와 원본 `@canon/tokens` 버전을 적는다. |
| 3 | parity 검사 | `node --test`로 두 가지를 검사한다. 하나는 신선도다. 임시 디렉터리에 다시 생성한 결과가 커밋된 파일과 바이트 단위로 같아야 한다. 다른 하나는 CSS 대조다. 생성된 `variables.css`의 모든 `--semantic-*`, `--spacing-*`, `--radius-*`, `--shadow-*`, `--control-*`, `--icon-*`, `--border-*`가 결정 5의 이름 규칙으로 번역한 Swift와 Kotlin 멤버와 1:1로 대응해야 한다. `--typography-*` 속성 변수는 스타일 단위로 묶어 `CanonTypography` 멤버 하나와 대응시킨다. 또 각 (scheme, tint, brand, shape) 조합에서 CSS `var()` 체인을 풀어 계산한 값이 생성된 Swift·Kotlin 리터럴과 같아야 한다. |
| 4 | 공개 범위 | `semantic` 색, `spacing`, `radius`(shape 축), `shadow`, `typography`와 컴포넌트 치수 `control.height`, `icon.size`, `border.width`만 공개한다. 치수 그룹은 2026-11-22 사용자 결정으로 더했다. 컴포넌트 모듈(`CanonUI`, `:canon-ui`)이 React와 같은 정본 값으로 size를 그리려면 다른 모듈에서 읽을 수 있어야 한다. 프리미티브 `color.*`와 `tint.*`, `brand.*` 스케일은 생성 코드 안에서 `internal`로 둔다. |
| 5 | 이름 번역 | 멤버는 그룹마다 하나인 타입에 둔다. `--semantic-*`는 `CanonColors`, `--spacing-*`는 `CanonSpacing`, `--radius-*`는 `CanonRadius`, `--shadow-*`는 `CanonShadow`, `--typography-*`는 `CanonTypography`, `--control-*`는 `CanonControl`, `--icon-*`는 `CanonIcon`, `--border-*`는 `CanonBorder`다. 멤버 이름은 CSS 이름에서 `--`와 그룹 세그먼트(`semantic-`, `spacing-`, `radius-`, `shadow-`, `typography-`, `control-`, `icon-`, `border-`)를 빼고 lowerCamelCase로 바꾼 것이다. `control`, `text`, `border` 같은 semantic 하위 그룹은 남긴다. `CanonTypography`는 스타일 하나가 멤버 하나이므로 끝의 속성 세그먼트도 뺀다. 숫자와 숫자 사이의 `-`는 `_`로 바꾼다. 그룹 안에 숫자로 시작하는 멤버가 하나라도 있으면 그 그룹의 모든 멤버에 그룹 이름 접두사를 다시 붙인다. 생성 코드 안의 내부 brand 스케일 멤버(`BrandPalette`)는 숫자로 시작하므로 그룹 이름 대신 `c` 접두사를 붙인다(`brand.default.600` → `c600`). 그래서 `spacing.025`가 있는 `CanonSpacing`, `radius.2xl`이 있는 `CanonRadius`, `shadow.2xl`이 있는 `CanonShadow`는 접두사를 붙이고(`spacing025`, `radiusMd`, `shadowLg`), `CanonColors`와 `CanonTypography`는 붙이지 않는다(`statusInformativeDefault`, `body16`). 모드 이름은 Swift enum case(`cool`, `` `default` ``), Kotlin enum entry(`Cool`, `Default`)로 쓴다. |
| 6 | 값 타입 | SwiftUI는 `Color`, `CGFloat`, `Font`, Compose는 `Color`, `Dp`, `TextUnit`, `TextStyle`을 쓴다. 색은 sRGB 성분과 alpha를 그대로 옮긴다. |
| 7 | 테마 접근 | SwiftUI는 `EnvironmentKey`로 `CanonTheme` 값을 전달하고, Compose는 `staticCompositionLocalOf`와 `object CanonTheme` accessor를 쓴다. 기본값은 축의 기본 모드(`tint: cool`, `brand: default`, `shape: default`)이므로 루트 설정 없이도 web `:root`와 같은 값을 쓴다. |
| 8 | MaterialTheme | Canon은 `MaterialTheme`을 감싸거나 Material `ColorScheme`에 매핑하지 않는다. Material3 컴포넌트를 내부에서 쓰는 Canon 컴포넌트는 색, 모양, 글자 스타일을 Canon 값으로 직접 넘긴다. |
| 9 | 다크 appearance | 플랫폼마다 고르는 지점이 다르다. iOS는 light와 dark 색 세트를 둘 다 테마 값에 담고, 사용하는 지점에서 `@Environment(\.colorScheme)`으로 고른다. Compose는 루트의 `CanonTheme(darkTheme = isSystemInDarkTheme())` 인자로 한 세트를 한 번 골라 composition local에 넣는다. Canon은 `preferredColorScheme`을 호출하지 않는다. |
| 10 | 테마 축 선택 | 앱 루트에서 한 번 `.canonTheme(tint:brand:shape:)` modifier 또는 `CanonTheme(tint, brand, shape) { }`로 정한다. 하위 영역의 축 재정의는 지원하지 않고, 중첩 호출은 debug assertion으로 알린다. |
| 11 | 단위 | px 값은 숫자 그대로 pt와 dp로 옮긴다. 글자 크기는 iOS에서 Dynamic Type 기준 크기(pt), Android에서 sp다. |
| 12 | 행간·자간 | 행간은 iOS에서 Dynamic Type으로 배율한 행 높이로 계산하고, Compose에서 글자 크기에 대한 비율 `em`으로 쓴다. 자간은 두 플랫폼 모두 em 기준을 유지한다. 공식은 아래 단위 변환 절에 있다. |
| 13 | shadow | 출력은 CSS 층 목록(`x`, `y`, `blur`, `spread`, `color`)을 그대로 보존한다. iOS는 층마다 SwiftUI `.shadow(color:radius:x:y:)`로 그리고 spread는 버린다. Compose는 층마다 `Modifier.dropShadow(shape, shadow)`와 `Shadow(radius, spread, offset, color)`로 그린다. `shape`는 그림자를 그리는 컴포넌트의 radius 토큰으로 만든 모양이다. elevation 기반 `Modifier.shadow`는 쓰지 않는다. |
| 14 | Pretendard | Pretendard 1.3.9의 static OTF 네 개(Regular 400, Medium 500, SemiBold 600, Bold 700)를 수정하지 않고 번들한다. iOS는 SwiftPM `.process` resource로 넣고 `CTFontManagerRegisterFontsForURL`로 process scope에 등록한다. Android는 `res/font/`에 넣는다. |
| 15 | Dynamic Type | 29개 스타일은 모두 `Font.custom(_:size:relativeTo:)`로 만들고, `relativeTo`는 기본(Large) 크기가 가장 가까운 `Font.TextStyle`로 정한다. 크기가 똑같이 가까우면 더 큰 쪽을 고른다. 토큰 출력은 배율 상한을 두지 않는다. |
| 16 | Android 모듈과 package | 저장소 루트 `android/`에 독립 Gradle 빌드(`android/settings.gradle.kts`)를 둔다. 토큰은 `:canon-tokens` 모듈이고, 컴포넌트는 이후 `:canon-ui` 모듈에 둔다. 두 모듈은 `Package.swift`의 `CanonTokens`, `CanonUI` target과 1:1이다. pnpm workspace(`packages/*`, `apps/*`)와 섞지 않으려고 `packages/` 밖에 둔다. Kotlin package는 `canon.tokens`와 `canon.ui`다. `:canon-tokens`의 생성 Kotlin은 `src/generated/kotlin/`에 두고 main source set에 등록하며, 손으로 작성하는 코드는 `src/main/kotlin/`에 둔다. 두 곳 모두 디렉터리가 package와 일치한다. Maven groupId를 정하면 그 앞에 groupId를 붙인다. 정하기 전에는 다른 조직 도메인을 package 이름으로 쓰지 않는다. |

## 생성 API 모양

이름 번역의 예:

| 토큰 경로 | CSS | Swift / Kotlin 멤버 |
| --- | --- | --- |
| `semantic.light.status.informative.default` | `--semantic-status-informative-default` | `CanonColors.statusInformativeDefault` |
| `semantic.light.control.selected-pressed` | `--semantic-control-selected-pressed` | `CanonColors.controlSelectedPressed` |
| `semantic.light.overlay.hover-inverse` | `--semantic-overlay-hover-inverse` | `CanonColors.overlayHoverInverse` |
| `spacing.025`, `spacing.1200` | `--spacing-025`, `--spacing-1200` | `CanonSpacing.spacing025`, `CanonSpacing.spacing1200` |
| `shape.sharp.radius.2xl`, `shape.default.radius.md` | `--radius-2xl`, `--radius-md` | `CanonRadius.radius2xl`, `CanonRadius.radiusMd` |
| `shadow.lg` | `--shadow-lg` | `CanonShadow.shadowLg` |
| `control.height.md`, `icon.size.18`, `border.width.focus` | `--control-height-md`, `--icon-size-18`, `--border-width-focus` | `CanonControl.heightMd`, `CanonIcon.size18`, `CanonBorder.widthFocus` |
| `typography.body.16.default`, `typography.body.16.semibold` | `--typography-body-16-*`, `--typography-body-16-semibold-*` | `CanonTypography.body16`, `CanonTypography.body16Semibold` |

semantic 색은 축 팔레트를 인자로 받는 함수로 생성해 CSS 별칭 체인을 그대로 옮긴다. 축 모드가 늘어도 생성 코드는 조합 수만큼 늘지 않고 모드 수만큼만 늘어난다.

```swift
// Sources/CanonTokens/Generated/CanonColors.swift (생성, 일부)
public struct CanonColors: Equatable, Sendable {
    public let surfaceDefault: Color
    public let controlAccent: Color
    public let statusInformativeDefault: Color
    // ... semantic 51개
    static func light(tint: TintPalette, brand: BrandPalette) -> CanonColors {
        CanonColors(surfaceDefault: tint.surfaceDefault,      // {tint.cool.surface.default}
                    controlAccent: brand.c600,                // {brand.default.600}
                    statusInformativeDefault: Primitive.blue600 /* {color.blue.600} */)
    }
}

// 손으로 작성하는 진입점
public struct CanonTheme: Sendable {
    public let light: CanonColors, dark: CanonColors, radius: CanonRadius
    public func colors(_ scheme: ColorScheme) -> CanonColors { scheme == .dark ? dark : light }
}
// 컴포넌트 내부
@Environment(\.canonTheme) private var theme
@Environment(\.colorScheme) private var scheme
.background(theme.colors(scheme).controlAccent)
```

```kotlin
// generated/CanonColors.kt (생성, 일부)
@Immutable
data class CanonColors(
    val surfaceDefault: Color,
    val controlAccent: Color,
    val statusInformativeDefault: Color,
    // ...
)
internal fun lightColors(tint: TintPalette, brand: BrandPalette) = CanonColors(
    surfaceDefault = tint.surfaceDefault,
    controlAccent = brand.c600,
    statusInformativeDefault = Primitive.Blue600, // Color(0xFF......)
)
object CanonSpacing { val spacing200: Dp = 16.dp /* ... */ }

// 손으로 작성하는 진입점
@Composable
fun CanonTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    tint: CanonTint = CanonTint.Cool,
    brand: CanonBrand = CanonBrand.Default,
    shape: CanonShape = CanonShape.Default,
    content: @Composable () -> Unit,
)
object CanonTheme {
    val colors: CanonColors @Composable @ReadOnlyComposable get() = LocalCanonColors.current
    val radius: CanonRadius @Composable @ReadOnlyComposable get() = LocalCanonRadius.current
}
```

iOS 16을 지원하므로 iOS 17 이상의 `@Entry` macro 대신 `EnvironmentKey`를 직접 선언한다. `Color`는 sRGB 성분으로 만들고 asset catalog를 쓰지 않는다.

## 단위 변환

- 길이: `spacing`, `radius`, shadow 오프셋은 `N px → N pt`(iOS), `N px → N.dp`(Android)다. CSS px, iOS pt, Android dp는 모두 기기 배율과 무관한 논리 단위라 숫자를 바꾸지 않는다.
- 글자 크기: `fontSize`를 `S`라 하면 iOS는 `Font.custom(name, size: S, relativeTo: style)`, Android는 `S.sp`다.
- 행간: `lineHeight`를 `L`이라 하면 Compose는 `lineHeight = (L / S).em`이다. Android 14의 비선형 배율에서는 큰 sp 값이 작은 sp 값보다 덜 커지므로, `L.sp`로 쓰면 큰 배율에서 행간이 글자보다 덜 늘어난다. em은 글자 크기에 대한 비율이라 이 차이가 생기지 않는다. Android 14 안내는 행간을 sp로 지정하라고 하지만, 그 근거는 `TextView`가 `textSize`와 `lineHeight`가 모두 sp일 때 비율을 보정한다는 것이다. Compose에서는 em으로 같은 비율을 직접 표현한다. 출력에 `LineHeightStyle(alignment = Center, trim = None)`도 넣는다. iOS 16 SwiftUI에는 행 높이 API가 없으므로 Canon 내부 text modifier가 `L' = UIFontMetrics(forTextStyle: style).scaledValue(for: L)`을 구하고, `.lineSpacing(L' − uiFont.lineHeight)`와 위아래 `(L' − uiFont.lineHeight) / 2` padding을 적용한다. `uiFont`는 같은 이름, 크기, text style로 배율한 Pretendard `UIFont`다.
- 자간: `letterSpacing`을 `E em`이라 하면 Compose는 `E.em`, iOS는 `.tracking(E × S')`다. `S'`는 Dynamic Type으로 배율한 글자 크기다. `View.tracking(_:)`는 iOS 16부터 쓸 수 있다.
- 계산 예: `typography.heading.36`은 `font.size.36`(36px), `line-height.12`(48px), `letter-spacing.snug`(-0.01em)다. Compose는 `fontSize = 36.sp`, `lineHeight = 1.3333.em`, `letterSpacing = (-0.01).em`이다. iOS 기본 크기에서는 `size: 36`, `relativeTo: .largeTitle`, 행 높이 48pt, `tracking(-0.36)`이다. `typography.body.16.default`는 `16.sp`, `1.625.em`(26/16), `0.em`이고 iOS는 `relativeTo: .callout`이다.

## Dynamic Type 대응

기본(Large) 크기가 가장 가까운 text style을 고른다. HIG 표의 Large 기본 크기는 Large Title 34, Title 1 28, Title 2 22, Title 3 20, Body 17, Callout 16, Subhead 15, Footnote 13, Caption 1 12, Caption 2 11pt다.

| Canon 스타일 | `relativeTo` |
| --- | --- |
| `display.60`, `display.48`, `heading.36` | `.largeTitle` |
| `heading.30` | `.title` |
| `heading.24` | `.title2` |
| `heading.20` | `.title3` |
| `body.18`, `label.18` (default, semibold) | `.body` |
| `body.16`, `label.16` (default, semibold) | `.callout` |
| `body.14`, `label.14` (default, semibold) | `.subheadline` |
| `body.13`, `label.13` (default, semibold) | `.footnote` |
| `label.12` (default, semibold), `caption.12` | `.caption` |
| `label.11`, `label.10`, `caption.11`, `caption.10` | `.caption2` |

배율 곡선은 플랫폼에 맡긴다. HIG 표에서 AX5일 때 Large Title은 34pt에서 60pt(약 1.8배), Body는 17pt에서 53pt(약 3.1배)가 된다. 그래서 큰 제목은 덜 커지고 본문은 많이 커진다. Android 14 이상은 시스템이 최대 200%까지 비선형 배율을 적용하고, Canon은 sp와 em만 써서 이 곡선을 그대로 따른다. 토큰은 상한을 두지 않는다. 높이가 고정된 맥락에서 `dynamicTypeSize(...DynamicTypeSize.accessibility3)` 같은 범위 제한을 둘지는 컴포넌트마다 정하고, 제한할 때는 large content viewer를 함께 검토한다.

## 책임 경계

| 주체 | 소유하는 것 |
| --- | --- |
| `tokens/*.json` | 값과 별칭 구조, 축과 모드 목록. 모바일 전용 값을 두지 않는다. |
| `build-mobile.js` | 이름 번역, 별칭 체인 보존, 색·길이·글자 값 변환, Swift와 Kotlin 파일 생성 |
| 손으로 작성하는 Swift·Kotlin 진입점 | `CanonTheme`, environment key와 composition local, 폰트 등록, text style·shadow 적용 modifier |
| Canon 컴포넌트 | 어떤 semantic 토큰을 어느 상태에 쓸지, Dynamic Type 범위 제한, Material3 내부 사용 시 값 주입 |
| Canon을 사용하는 앱 | 루트에서 축 모드를 고르는 일, 명시적 light·dark 선택(`preferredColorScheme`, `darkTheme` 인자) |

## 결과와 제약

- `buildTokens`와 npm 배포본 `./build`의 동작은 바뀌지 않는다. `canon eject`로 받은 프로젝트도 계속 CSS와 Tailwind만 만든다. `build.js`는 `cssPath`, `toKebab`, `AXES`를 export하도록만 바뀐다.
- 기본 Style Dictionary format `ios-swift/class.swift`와 `compose/object`는 쓰지 않는다. 이 format은 토큰마다 평평한 상수를 만들기 때문에 축별 별칭 체인과 light·dark 쌍을 표현하지 못하고, `ios-swift` transform group의 `color/UIColorSwift`는 UIKit `UIColor`를 만든다.
- SwiftPM 사용자는 git tag의 소스를 그대로 빌드하고 Node를 실행하지 않는다. 그래서 생성 파일을 커밋해야 한다. 토큰 JSON을 바꾼 커밋은 `pnpm --filter @canon/tokens build`와 모바일 생성을 함께 실행하고, 신선도 테스트가 누락을 잡는다.
- `semantic.*.control.selected-hover`와 `semantic.*.overlay.hover`, `overlay.hover-inverse`도 생성한다. 모바일에서 hover를 쓸지는 컴포넌트가 정한다.
- web은 테마 속성을 `html`에만 둔다. 모바일도 같은 규칙을 루트 호출로 옮긴다. SwiftUI environment와 CompositionLocal은 하위 재정의를 기술적으로 허용하지만, Figma와 web에 없는 중첩 테마를 모바일에서만 지원하면 두 표면의 결과가 달라진다. iOS는 색 세트를 사용 지점의 appearance로 고르므로, 플랫폼이 하위 영역의 appearance를 바꾸는 경우(시스템 sheet 등)에도 시스템 컨트롤과 어긋나지 않는다.
- asset catalog color set과 `UIColor(dynamicProvider:)`는 appearance 하나만 trait으로 바꿀 수 있고 tint·brand 축을 표현하지 못하므로 쓰지 않는다.
- SwiftUI `.shadow`에는 spread가 없다. 음수 spread는 web에서 그림자를 좁히는 용도이므로, iOS 그림자는 web보다 조금 넓어진다. CSS `blur`를 SwiftUI `radius`로 옮기는 배율은 첫 컴포넌트의 snapshot 비교로 확정한다. 확정 전까지는 `blur / 2`로 둔다.
- `Modifier.dropShadow`는 Compose UI 1.9(2025-08 Compose BOM `2025.08.00`) 이상이 필요하다. `Modifier.shadow(elevation)`은 spread와 blur를 지정할 수 없고 Material 광원 모델을 따르므로 web shadow 층을 표현하지 못한다.
- Pretendard는 SIL OFL 1.1이고 Reserved Font Name이 `Pretendard`다. subset이나 수정한 파일은 같은 이름으로 배포할 수 없으므로 원본 파일을 그대로 넣는다. OTF 네 개는 약 6.3MB이고, 가변 `PretendardVariable.ttf`는 6.7MB다. 크기 차이가 작은 데다 static 파일은 PostScript 이름과 `Font(resId, weight)`로 굵기를 정확히 고를 수 있어 가변 폰트 대신 static을 택한다. 이 크기는 앱 용량에 그대로 더해진다.
- `font.family.mono`(JetBrains Mono)는 이번 번들 대상이 아니다. 모바일 출력에서 `font.family`는 Pretendard만 쓴다.
- SwiftPM resource 번들은 앱 main bundle이 아니므로 `UIAppFonts` Info.plist 항목으로 등록할 수 없다. `Bundle.module`의 URL로 런타임에 등록한다.
- 진입점 구현(2026-11-22): Swift는 `Sources/CanonTokens/`의 `CanonTheme`, `.canonTheme(tint:brand:shape:)`, `CanonFonts.register()`, `.canonTextStyle(_:)`, `.canonShadow(_:in:)`이고, Kotlin은 `android/canon-tokens/src/main/kotlin/canon/tokens/`의 `CanonTheme`, `Modifier.canonShadow(layers, shape)`, 내부 `Pretendard` `FontFamily`다. 생성된 Kotlin `CanonTypography`는 `fontFamily = Pretendard`를 쓴다. Compose는 `TextStyle`의 em 행간·자간으로 결정 12를 충족하므로 text modifier를 두지 않는다. 적용 modifier와 `CanonFonts.register()`는 public이다(2026-11-22 사용자 결정). 토큰이 public이므로 앱이 같은 공식으로 적용할 수단도 공개하고, Kotlin은 `:canon-ui`가 다른 모듈이라 public이 필요하다. SwiftUI `.canonShadow`는 그림자를 만들려고 같은 모양을 view 뒤에 그리므로 view가 같은 모양의 불투명한 배경을 가져야 한다.
- Pretendard 번들: [v1.3.9 release](https://github.com/orioncactus/pretendard/releases/tag/v1.3.9)의 `Pretendard-1.3.9.zip`(47,304,526 bytes)에서 `public/static/`의 OTF 네 개와 `LICENSE.txt`를 수정 없이 넣었다. iOS는 `Sources/CanonTokens/Resources/`, Android는 `android/canon-tokens/src/main/res/font/pretendard_*.otf`(Android resource 이름 규칙 때문에 파일 이름만 바꿨다)와 `src/main/resources/META-INF/pretendard/LICENSE.txt`다. PostScript 이름은 `Pretendard-Regular`, `Pretendard-Medium`, `Pretendard-SemiBold`, `Pretendard-Bold`이고 `CanonTextStyle.fontName`과 같다.
- Android 툴체인(2026-11-22): Gradle wrapper 8.13, Android Gradle Plugin 8.13.2, Kotlin 2.2.21, Compose BOM `2025.08.00`, JDK 17이다. `./gradlew :canon-tokens:assembleDebug :canon-tokens:testDebugUnitTest`로 실행했다.
- 버전과 배포: 생성 파일 머리말에 `@canon/tokens` 버전을 기록하는 것까지만 정한다. iOS tag 규칙과 Android Maven 위치는 [Mobile foundation](./mobile-foundation.md)의 미정으로 남긴다. 토큰 값 변경이 모바일 버전을 어떻게 올리는지도 그 결정을 따른다.

## 미정

- Maven groupId. 정하면 Kotlin package 앞에 붙인다(`<groupId>.canon.tokens`). 바꿀 곳은 `build-mobile.js`의 package 상수(`KOTLIN_PACKAGE`)와 생성 파일 경로(`android/canon-tokens/src/generated/kotlin/canon/tokens/`), `android/canon-tokens/build.gradle.kts`의 `namespace`다.
- CSS `blur`를 SwiftUI shadow `radius`로 옮기는 정확한 배율과, iOS에서 spread를 근사할지 여부
- CSS `blur`를 Compose `Shadow`의 `radius`로 옮기는 배율. 2026-11-22 사용자 결정으로 시각 비교 전까지 임시로 `blur`를 그대로 쓴다(1:1).
- SwiftUI sheet, `fullScreenCover`, 별도 window에서 custom environment 값이 전달되는지 검증하는 일과, 전달되지 않을 때의 대응
- 컴포넌트별 Dynamic Type 범위 제한 목록
- 프리미티브 색과 brand 스케일을 앱에 공개할지 여부
- UIKit·View 화면을 위한 `UIColor`나 XML resource 출력 여부. 현재는 interop 화면에서 SwiftUI·Compose 컴포넌트를 쓰는 것만 지원한다.
- Bold Text 접근성 설정(iOS `legibilityWeight`, Android `fontWeightAdjustment`)을 굵기에 반영하는 방법

## 재검토 조건

1. 축 모드나 축 수가 늘어 함수형 팔레트 생성이 CSS 체인과 1:1로 대응하지 않는다.
2. 실제 앱이 하위 영역의 tint·brand·shape 재정의를 반복해서 요구한다.
3. 앱 용량 제약 때문에 Pretendard 번들을 선택 사항으로 바꾸거나 시스템 폰트로 대체해야 한다.
4. Style Dictionary 주 버전이 바뀌어 `build.js`와 `build-mobile.js`가 같은 인스턴스를 공유할 수 없다.
5. 최소 지원 버전이 바뀐다. iOS 17 이상이 되면 `EnvironmentKey` 선언 방식을, Compose UI 1.9 미만을 지원해야 하면 shadow 대응을 다시 정한다.
6. 기본 글꼴 크기에서 Compose의 `(L / S).em` 행간이 web·Figma의 행 높이와 다르게 측정된다.

## 근거

- [Mobile foundation](./mobile-foundation.md), [Component Properties](../foundations/properties.md), [Color](../foundations/color.md), [Typography](../foundations/typography.md)
- `packages/tokens/scripts/build.js`의 `cssPath`, `AXES`, `formatCss`와 `packages/tokens/tokens/*.json` (2026-11-22 확인)
- [Style Dictionary predefined formats](https://styledictionary.com/reference/hooks/formats/predefined/): `ios-swift/class.swift`, `ios-swift/any.swift`, `compose/object`의 옵션
- [Style Dictionary predefined transform groups](https://styledictionary.com/reference/hooks/transform-groups/predefined/): `ios-swift`의 `color/UIColorSwift`, `compose`의 `size/compose/em`
- [SwiftUI `Font.custom(_:size:relativeTo:)`](https://developer.apple.com/documentation/swiftui/font/custom(_:size:relativeto:)): iOS 14 이상, text style 기준 배율
- [SwiftUI `View.tracking(_:)`](https://developer.apple.com/documentation/swiftui/view/tracking(_:)): iOS 16 이상, pt 단위
- [SwiftUI `dynamicTypeSize(_:)`](https://developer.apple.com/documentation/swiftui/view/dynamictypesize(_:)-1m2tf): iOS 15 이상, 범위 제한과 large content viewer 권고
- [UIKit `UIFontMetrics.scaledValue(for:)`](https://developer.apple.com/documentation/uikit/uifontmetrics/scaledvalue(for:)): iOS 11 이상
- [UIKit `UIColor(dynamicProvider:)`](https://developer.apple.com/documentation/uikit/uicolor/init(dynamicprovider:)): trait collection만 받는 동적 색
- [Core Text `CTFontManagerRegisterFontsForURL`](https://developer.apple.com/documentation/coretext/ctfontmanagerregisterfontsforurl(_:_:_:)): URL의 폰트를 scope와 함께 등록
- [Bundling resources with a Swift package](https://developer.apple.com/documentation/xcode/bundling-resources-with-a-swift-package): swift-tools-version 5.3 이상, `.process`, `Bundle.module`
- [HIG Typography](https://developer.apple.com/design/human-interface-guidelines/typography): iOS Dynamic Type 크기표(Large 기본값, AX1~AX5), custom font의 Dynamic Type 지원 권고
- [Compose custom design systems](https://developer.android.com/develop/ui/compose/designsystems/custom): `staticCompositionLocalOf`, 완전 custom 테마와 Material 컴포넌트 값 주입
- [Compose fonts](https://developer.android.com/develop/ui/compose/text/fonts): `res/font`, `Font(resId, weight)`, 가변 폰트는 Android O 이상
- [Compose `TextStyle`](https://developer.android.com/reference/kotlin/androidx/compose/ui/text/TextStyle): `letterSpacing`의 sp·em, `lineHeight`, `lineHeightStyle`
- [Compose shadows](https://developer.android.com/develop/ui/compose/graphics/draw/shadows): `Modifier.shadow`는 elevation만 받고, `dropShadow`의 `Shadow`는 radius, spread, offset, color를 받는다
- [What's new in Jetpack Compose August '25](https://android-developers.googleblog.com/2025/08/whats-new-in-jetpack-compose-august-25-release.html): Compose 1.9의 `dropShadow`, `innerShadow`
- [Android 14 non-linear font scaling](https://developer.android.com/about/versions/14/features#non-linear-font-scaling): 최대 200%, 비선형 곡선, 행간도 sp로 지정하라는 권고
- [Pretendard](https://github.com/orioncactus/pretendard)와 [LICENSE](https://raw.githubusercontent.com/orioncactus/pretendard/main/LICENSE): SIL OFL, Reserved Font Name `Pretendard`, v1.3.9 static OTF와 `PretendardVariable.ttf` 크기
