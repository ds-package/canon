import SwiftUI

extension View {
    /// ``CanonShadow`` 토큰의 층을 `shape` 모양의 그림자로 view 뒤에 그린다.
    ///
    /// 층마다 `shape`를 하나씩 그리고 `.shadow(color:radius:x:y:)`를 적용한다. CSS처럼 목록의 첫 층이 가장 위에 보인다.
    ///
    /// ### 제약
    /// - SwiftUI 그림자에는 spread가 없어 spread는 버린다. 음수 spread를 쓰는 층은 web보다 조금 넓다.
    /// - CSS `blur`를 그림자 `radius`로 옮기는 배율은 아직 정하지 않았다. 확정 전까지 `blur / 2`를 쓴다.
    /// - 그림자를 만들려고 그린 모양이 view 뒤에 남으므로, view는 같은 모양의 불투명한 배경을 가져야 한다.
    ///
    /// - Parameters:
    ///   - layers: ``CanonShadow``의 값이다. 빈 목록이면 아무것도 그리지 않는다.
    ///   - shape: 그림자의 모양이다. view의 모서리 반경 토큰으로 만든 모양을 넘긴다.
    public func canonShadow<S: Shape>(_ layers: [CanonShadowLayer], in shape: S) -> some View {
        background(
            ZStack {
                // ZStack은 뒤에 둔 view를 위에 그리므로 마지막 층부터 놓는다.
                ForEach(layers.indices.reversed(), id: \.self) { index in
                    let layer = layers[index]
                    shape
                        .fill(Color.black)
                        .shadow(color: layer.color, radius: layer.blur / 2, x: layer.x, y: layer.y)
                }
            }
        )
    }
}
