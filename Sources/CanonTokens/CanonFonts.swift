import CoreText
import Foundation

/// 번들한 Pretendard 1.3.9 static OTF 네 개(Regular, Medium, SemiBold, Bold)를 등록한다.
///
/// 파일은 수정하지 않은 원본이고 라이선스는 SIL OFL 1.1이다(`Resources/Pretendard-LICENSE.txt`).
/// SwiftPM resource 번들은 앱 main bundle이 아니라 `UIAppFonts`로 등록할 수 없으므로 런타임에 process scope로 등록한다.
public enum CanonFonts {
    /// 번들한 폰트의 PostScript 이름이다. 파일 이름과 같고 ``CanonTextStyle/fontName``이 이 중 하나다.
    static let postScriptNames = ["Pretendard-Regular", "Pretendard-Medium", "Pretendard-SemiBold", "Pretendard-Bold"]

    /// Pretendard를 현재 process에 등록한다.
    ///
    /// ``SwiftUI/View/canonTheme(tint:brand:shape:)``와 ``SwiftUI/View/canonTextStyle(_:)``가 부르므로 보통은 직접 부르지 않는다.
    /// ``CanonTextStyle/font``를 이 둘 없이 쓸 때는 앱 시작 시 한 번 부른다. 여러 번 불러도 한 번만 등록한다.
    public static func register() {
        _ = registration
    }

    private static let registration: Void = {
        for name in postScriptNames {
            guard let url = Bundle.module.url(forResource: name, withExtension: "otf") else {
                assertionFailure("\(name).otf가 resource 번들에 없다.")
                continue
            }
            var error: Unmanaged<CFError>?
            if !CTFontManagerRegisterFontsForURL(url as CFURL, .process, &error),
               let cfError = error?.takeRetainedValue(),
               CFErrorGetCode(cfError) != CTFontManagerError.alreadyRegistered.rawValue {
                assertionFailure("\(name).otf를 등록하지 못했다: \(cfError)")
            }
        }
    }()
}
