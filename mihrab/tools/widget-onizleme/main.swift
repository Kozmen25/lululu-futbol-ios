// Widget görünümlerini Mac'te PNG'ye çizer (yalnızca önizleme; uygulamaya girmez).
import AppKit
import SwiftUI

NSTimeZone.default = TimeZone(identifier: "Europe/Istanbul")!
let out = CommandLine.arguments.count > 1 ? CommandLine.arguments[1] : "widget-out"
try? FileManager.default.createDirectory(atPath: out, withIntermediateDirectories: true)

let now = Date()
let d = makeVakitData(at: now, cityName: "İstanbul", lat: 41.0082, lon: 28.9784)

@MainActor
func save<V: View>(_ name: String, _ v: V) {
  let r = ImageRenderer(content: v.environment(\.colorScheme, .dark))
  r.scale = 3
  guard let img = r.nsImage, let tiff = img.tiffRepresentation,
        let rep = NSBitmapImageRep(data: tiff), let png = rep.representation(using: .png, properties: [:]) else {
    print("HATA", name); return
  }
  try? png.write(to: URL(fileURLWithPath: "\(out)/\(name).png"))
  print("ok", name)
}

@MainActor
func home<V: View>(_ name: String, _ w: CGFloat, _ h: CGFloat, _ v: V) {
  save(name, v.padding(16).frame(width: w, height: h).background(MC.bg)
    .clipShape(RoundedRectangle(cornerRadius: 22, style: .continuous)).padding(10))
}

@MainActor
func lock<V: View>(_ name: String, _ w: CGFloat, _ h: CGFloat, _ v: V) {
  save(name, v.frame(width: w, height: h).padding(8)
    .background(RoundedRectangle(cornerRadius: 16).fill(Color(red: 0.13, green: 0.15, blue: 0.20))).padding(10))
}

MainActor.assumeIsolated {
  home("01-siradaki-kucuk", 170, 170, NextSmallView(d: d))
  home("02-siradaki-orta", 364, 170, NextMediumView(d: d))
  home("03-siradaki-buyuk", 364, 382, LargeView(d: d))
  home("04-liste-kucuk", 170, 170, ListSmallView(d: d))
  home("05-gun-yayi-uzun", 364, 170, ArcMediumView(d: d))
  lock("06-kilit-siradaki", 172, 76, LockNextRectView(d: d))
  lock("07-kilit-tum-vakitler", 172, 76, LockAllRectView(d: d))
  lock("08-kilit-yuvarlak", 76, 76, ZStack { Circle().fill(Color.white.opacity(0.12)); LockCircularView(d: d) })
  lock("09-kilit-satir", 260, 22, LockInlineText(d: d).font(.system(size: 15, weight: .semibold)).foregroundStyle(.white))
}
