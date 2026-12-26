import SwiftUI
import UIKit
import XCTest

/// ImageRenderer 결과를 sRGB RGBA8로 다시 그려 픽셀을 읽는다.
struct TestBitmap {
    let width: Int
    let height: Int
    private let bytes: [UInt8]

    init(_ image: UIImage) {
        let cgImage = image.cgImage!
        width = cgImage.width
        height = cgImage.height
        var data = [UInt8](repeating: 0, count: width * height * 4)
        let context = CGContext(
            data: &data, width: width, height: height, bitsPerComponent: 8, bytesPerRow: width * 4,
            space: CGColorSpace(name: CGColorSpace.sRGB)!,
            bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue
        )!
        context.draw(cgImage, in: CGRect(x: 0, y: 0, width: width, height: height))
        bytes = data
    }

    func rgba(_ x: Int, _ y: Int) -> [Int] {
        let offset = (y * width + x) * 4
        return (0..<4).map { Int(bytes[offset + $0]) }
    }

    /// x열에서 alpha가 있는 행의 수다.
    func opaqueRows(atX x: Int) -> Int {
        (0..<height).filter { rgba(x, $0)[3] > 0 }.count
    }

    /// y행에서 alpha가 있는 열의 수다.
    func opaqueColumns(atY y: Int) -> Int {
        (0..<width).filter { rgba($0, y)[3] > 0 }.count
    }
}

func rgba(_ color: Color) -> [Int] {
    var r: CGFloat = 0, g: CGFloat = 0, b: CGFloat = 0, a: CGFloat = 0
    UIColor(color).getRed(&r, green: &g, blue: &b, alpha: &a)
    return [r, g, b, a].map { Int(($0 * 255).rounded()) }
}

extension XCTestCase {
    /// sRGB 8bit 성분이 2 이내로 같은지 본다.
    func assertPixel(_ actual: [Int], _ expected: [Int], file: StaticString = #filePath, line: UInt = #line) {
        for (a, e) in zip(actual, expected) {
            XCTAssertLessThanOrEqual(abs(a - e), 2, "\(actual) != \(expected)", file: file, line: line)
        }
    }
}
