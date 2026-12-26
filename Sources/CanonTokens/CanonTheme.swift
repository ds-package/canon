import SwiftUI

/// 앱 루트가 고른 tint·brand·shape 축 모드로 만든 Canon 테마 값이다.
///
/// light와 dark 색 세트를 함께 담고, 사용하는 지점에서 현재 appearance로 하나를 고른다.
/// 앱은 이 값을 직접 만들지 않고 루트에서 ``SwiftUI/View/canonTheme(tint:brand:shape:)``로 축 모드를 정한다.
///
/// ```swift
/// @Environment(\.canonTheme) private var theme
/// @Environment(\.colorScheme) private var colorScheme
///
/// var body: some View {
///     Text("Canon").foregroundStyle(theme.colors(colorScheme).textDefault)
/// }
/// ```
public struct CanonTheme: Equatable, Sendable {
    /// 배경·표면·테두리·컨트롤 중립색의 색조 축 모드다.
    public let tint: CanonTint
    /// 브랜드 색 축 모드다.
    public let brand: CanonBrand
    /// 모서리 반경 축 모드다.
    public let shape: CanonShape
    /// light appearance의 semantic 색이다.
    public let light: CanonColors
    /// dark appearance의 semantic 색이다.
    public let dark: CanonColors
    /// shape 모드의 모서리 반경이다.
    public let radius: CanonRadius

    init(tint: CanonTint = .cool, brand: CanonBrand = .default, shape: CanonShape = .default) {
        let tintPalette = TintPalette.of(tint)
        let brandPalette = BrandPalette.of(brand)
        self.tint = tint
        self.brand = brand
        self.shape = shape
        light = .light(tint: tintPalette, brand: brandPalette)
        dark = .dark(tint: tintPalette, brand: brandPalette)
        radius = .of(shape)
    }

    /// appearance에 맞는 semantic 색 세트다.
    ///
    /// - Parameter scheme: 사용하는 지점의 `@Environment(\.colorScheme)` 값이다.
    public func colors(_ scheme: ColorScheme) -> CanonColors {
        scheme == .dark ? dark : light
    }
}

private struct CanonThemeKey: EnvironmentKey {
    static let defaultValue = CanonTheme()
}

private struct CanonThemeAppliedKey: EnvironmentKey {
    static let defaultValue = false
}

extension EnvironmentValues {
    /// 가장 가까운 ``SwiftUI/View/canonTheme(tint:brand:shape:)``가 정한 Canon 테마다.
    ///
    /// 루트 설정이 없으면 기본 모드(tint `cool`, brand `default`, shape `default`)의 값이다. web `:root`와 같은 값이다.
    public internal(set) var canonTheme: CanonTheme {
        get { self[CanonThemeKey.self] }
        set { self[CanonThemeKey.self] = newValue }
    }

    var canonThemeApplied: Bool {
        get { self[CanonThemeAppliedKey.self] }
        set { self[CanonThemeAppliedKey.self] = newValue }
    }
}

extension View {
    /// 앱 루트에서 Canon 테마의 축 모드를 한 번 정하고 Pretendard를 등록한다.
    ///
    /// ### 제약
    /// - 하위 영역의 축 재정의는 지원하지 않는다. 이미 Canon 테마를 정한 view 안에서 다시 부르면 실패한다(debug assertion).
    /// - light와 dark는 이 modifier가 고르지 않는다. 사용하는 지점의 `colorScheme`이 고른다. Canon은 `preferredColorScheme`을 호출하지 않는다.
    ///
    /// - Parameters:
    ///   - tint: 배경·표면·테두리·컨트롤 중립색의 색조 축 모드다. 기본값은 `.cool`이다.
    ///   - brand: 브랜드 색 축 모드다. 기본값은 `.default`다.
    ///   - shape: 모서리 반경 축 모드다. 기본값은 `.default`다.
    public func canonTheme(tint: CanonTint = .cool, brand: CanonBrand = .default, shape: CanonShape = .default) -> some View {
        modifier(CanonThemeModifier(theme: CanonTheme(tint: tint, brand: brand, shape: shape)))
    }
}

struct CanonThemeModifier: ViewModifier {
    let theme: CanonTheme
    @Environment(\.canonThemeApplied) private var applied

    func body(content: Content) -> some View {
        CanonDebug.check(!applied, "canonTheme(tint:brand:shape:)은 앱 루트에서 한 번만 호출한다. 하위 영역의 축 재정의는 지원하지 않는다.")
        CanonFonts.register()
        return content
            .environment(\.canonTheme, theme)
            .environment(\.canonThemeApplied, true)
    }
}

/// 타입으로 막지 못한 오용을 알리는 내부 검사다. 기본 동작은 `assertionFailure`이고 `-O` 빌드에서는 멈추지 않는다.
enum CanonDebug {
    static var failureHandler: (String) -> Void = { message in assertionFailure(message) }

    static func check(_ condition: Bool, _ message: @autoclosure () -> String) {
        if !condition { failureHandler(message()) }
    }
}
