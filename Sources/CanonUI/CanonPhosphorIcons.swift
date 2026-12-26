import SwiftUI

/// Canon 컴포넌트 안에서 쓰는 Phosphor 아이콘이다.
///
/// path 문자열은 `@phosphor-icons/react` 2.1.10(MIT)의 `dist/defs/Check.es.js`, `dist/defs/Minus.es.js`에 있는
/// bold weight의 `d` 값을 수정하지 않고 옮겼다. 라이선스는 `Resources/Phosphor-LICENSE.txt`다.
/// weight는 docs/foundations/icons.md의 규칙(컨트롤 안은 bold)을 따른다.
enum CanonPhosphorIcon {
    case check
    case minus

    /// Phosphor bold path다. 좌표계는 Phosphor viewBox `0 0 256 256`이다.
    var pathData: String {
        switch self {
        case .check: "M232.49,80.49l-128,128a12,12,0,0,1-17,0l-56-56a12,12,0,1,1,17-17L96,183,215.51,63.51a12,12,0,0,1,17,17Z"
        case .minus: "M228,128a12,12,0,0,1-12,12H40a12,12,0,0,1,0-24H216A12,12,0,0,1,228,128Z"
        }
    }
}

/// Phosphor path를 view 크기에 맞춰 그리는 모양이다. 채움은 호출자가 정한다.
struct CanonPhosphorShape: Shape {
    let icon: CanonPhosphorIcon

    func path(in rect: CGRect) -> Path {
        let scale = min(rect.width, rect.height) / 256
        let transform = CGAffineTransform(translationX: rect.midX - 128 * scale, y: rect.midY - 128 * scale)
            .scaledBy(x: scale, y: scale)
        return CanonSVGPath.parse(icon.pathData).applying(transform)
    }
}

/// SVG path 문자열을 SwiftUI `Path`로 바꾼다. Phosphor path가 쓰는 M, L, H, V, A, Z와 소문자 상대 명령만 지원한다.
enum CanonSVGPath {
    static func parse(_ data: String) -> Path {
        var path = Path()
        var tokens = Tokenizer(data)
        var command: Character = "M"
        var current = CGPoint.zero
        var start = CGPoint.zero

        while let next = tokens.peekCommand() ?? (tokens.hasNumber ? command : nil) {
            if tokens.peekCommand() != nil { tokens.consumeCommand() }
            let relative = next.isLowercase
            let origin = relative ? current : .zero
            switch next.uppercased().first! {
            case "M":
                current = CGPoint(x: origin.x + tokens.number(), y: origin.y + tokens.number())
                start = current
                path.move(to: current)
                // M 뒤에 이어지는 좌표 쌍은 L이다.
                command = relative ? "l" : "L"
                continue
            case "L":
                current = CGPoint(x: origin.x + tokens.number(), y: origin.y + tokens.number())
                path.addLine(to: current)
            case "H":
                current = CGPoint(x: (relative ? current.x : 0) + tokens.number(), y: current.y)
                path.addLine(to: current)
            case "V":
                current = CGPoint(x: current.x, y: (relative ? current.y : 0) + tokens.number())
                path.addLine(to: current)
            case "A":
                let rx = tokens.number(), ry = tokens.number(), rotation = tokens.number()
                let largeArc = tokens.number() != 0, sweep = tokens.number() != 0
                let end = CGPoint(x: origin.x + tokens.number(), y: origin.y + tokens.number())
                addArc(to: &path, from: current, to: end, rx: rx, ry: ry, rotation: rotation, largeArc: largeArc, sweep: sweep)
                current = end
            case "Z":
                path.closeSubpath()
                current = start
            default:
                assertionFailure("Unsupported SVG path command \(next)")
                return path
            }
            command = next
        }
        return path
    }

    /// SVG 끝점 표기 원호를 중심 표기로 바꾸고 90도 이하 조각의 cubic Bézier로 근사한다(SVG 1.1 부록 F.6.5).
    private static func addArc(to path: inout Path, from p0: CGPoint, to p1: CGPoint, rx: CGFloat, ry: CGFloat,
                               rotation: CGFloat, largeArc: Bool, sweep: Bool) {
        var rx = abs(rx), ry = abs(ry)
        guard rx > 0, ry > 0, p0 != p1 else { path.addLine(to: p1); return }
        let phi = rotation * .pi / 180
        let cosPhi = cos(phi), sinPhi = sin(phi)
        let dx = (p0.x - p1.x) / 2, dy = (p0.y - p1.y) / 2
        let x1p = cosPhi * dx + sinPhi * dy
        let y1p = -sinPhi * dx + cosPhi * dy
        let lambda = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry)
        if lambda > 1 { rx *= sqrt(lambda); ry *= sqrt(lambda) }
        let numerator = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p
        let denominator = rx * rx * y1p * y1p + ry * ry * x1p * x1p
        var coefficient = sqrt(max(0, numerator / denominator))
        if largeArc == sweep { coefficient = -coefficient }
        let cxp = coefficient * rx * y1p / ry
        let cyp = -coefficient * ry * x1p / rx
        let cx = cosPhi * cxp - sinPhi * cyp + (p0.x + p1.x) / 2
        let cy = sinPhi * cxp + cosPhi * cyp + (p0.y + p1.y) / 2

        func angle(_ ux: CGFloat, _ uy: CGFloat, _ vx: CGFloat, _ vy: CGFloat) -> CGFloat {
            let sign: CGFloat = ux * vy - uy * vx < 0 ? -1 : 1
            let dot = (ux * vx + uy * vy) / (sqrt(ux * ux + uy * uy) * sqrt(vx * vx + vy * vy))
            return sign * acos(min(1, max(-1, dot)))
        }
        let theta1 = angle(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry)
        var delta = angle((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry)
        if !sweep && delta > 0 { delta -= 2 * .pi }
        if sweep && delta < 0 { delta += 2 * .pi }

        let segments = max(1, Int(ceil(abs(delta) / (.pi / 2))))
        let step = delta / CGFloat(segments)
        let k = 4 / 3 * tan(step / 4)
        func point(_ t: CGFloat) -> CGPoint {
            CGPoint(x: cx + rx * cos(t) * cosPhi - ry * sin(t) * sinPhi, y: cy + rx * cos(t) * sinPhi + ry * sin(t) * cosPhi)
        }
        func derivative(_ t: CGFloat) -> CGPoint {
            CGPoint(x: -rx * sin(t) * cosPhi - ry * cos(t) * sinPhi, y: -rx * sin(t) * sinPhi + ry * cos(t) * cosPhi)
        }
        var t = theta1
        for _ in 0..<segments {
            let a = point(t), b = point(t + step)
            let da = derivative(t), db = derivative(t + step)
            path.addCurve(to: b,
                          control1: CGPoint(x: a.x + k * da.x, y: a.y + k * da.y),
                          control2: CGPoint(x: b.x - k * db.x, y: b.y - k * db.y))
            t += step
        }
    }

    private struct Tokenizer {
        private let scalars: [Character]
        private var index = 0

        init(_ data: String) { scalars = Array(data) }

        private mutating func skipSeparators() {
            while index < scalars.count, scalars[index] == "," || scalars[index].isWhitespace { index += 1 }
        }

        mutating func peekCommand() -> Character? {
            skipSeparators()
            guard index < scalars.count, scalars[index].isLetter else { return nil }
            return scalars[index]
        }

        mutating func consumeCommand() { index += 1 }

        var hasNumber: Bool {
            var probe = index
            while probe < scalars.count, scalars[probe] == "," || scalars[probe].isWhitespace { probe += 1 }
            guard probe < scalars.count else { return false }
            let c = scalars[probe]
            return c.isNumber || c == "-" || c == "+" || c == "."
        }

        /// 숫자 하나를 읽는다. `-`는 앞 숫자와 구분자 없이 붙을 수 있고, 두 번째 `.`는 새 숫자의 시작이다.
        mutating func number() -> CGFloat {
            skipSeparators()
            let begin = index
            var seenDot = false
            if index < scalars.count, scalars[index] == "-" || scalars[index] == "+" { index += 1 }
            while index < scalars.count {
                let c = scalars[index]
                if c.isNumber { index += 1 } else if c == ".", !seenDot { seenDot = true; index += 1 } else { break }
            }
            return CGFloat(Double(String(scalars[begin..<index])) ?? 0)
        }
    }
}
