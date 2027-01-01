// Mihrab widget görünümleri — yalnızca SwiftUI kullanır (Mac'te önizleme için de derlenir).
import SwiftUI

let PRAYER_NAMES = ["İmsak", "Güneş", "Öğle", "İkindi", "Akşam", "Yatsı"]
let PRAYER_SHORT = ["İmsak", "Güneş", "Öğle", "İkindi", "Akşam", "Yatsı"]
let PRAYER_ICONS = ["moon.stars.fill", "sunrise.fill", "sun.max.fill", "sun.min.fill", "sunset.fill", "moon.fill"]

// MARK: Renkler
enum MC {
  static let navyTop = Color(red: 0.10, green: 0.18, blue: 0.40)
  static let navyMid = Color(red: 0.05, green: 0.10, blue: 0.24)
  static let navyBot = Color(red: 0.02, green: 0.05, blue: 0.14)
  static let gold = Color(red: 0.89, green: 0.76, blue: 0.48)
  static let goldDeep = Color(red: 0.78, green: 0.62, blue: 0.33)
  static let cream = Color(red: 0.98, green: 0.95, blue: 0.88)
  static let ink = Color(red: 0.04, green: 0.08, blue: 0.20)
  static var bg: LinearGradient {
    LinearGradient(colors: [navyTop, navyMid, navyBot], startPoint: .topLeading, endPoint: .bottomTrailing)
  }
}

// MARK: Veri
struct VakitData {
  let date: Date
  let cityName: String
  let times: [Date]     // bugünün 6 vakti
  let nextIndex: Int    // sıradaki vakit (yarının imsakı ise 0)
  let nextTime: Date
  let prevTime: Date    // bir önceki vakit (ilerleme çubuğu için)
  let isTomorrow: Bool

  var progress: Double {
    let total = nextTime.timeIntervalSince(prevTime)
    guard total > 0 else { return 0 }
    return min(1, max(0, date.timeIntervalSince(prevTime) / total))
  }
  var nextName: String { PRAYER_NAMES[nextIndex] }
}

func makeVakitData(at now: Date, cityName: String, lat: Double, lon: Double) -> VakitData {
  let cal = Calendar.current
  let today = PrayerCalc.times(for: now, lat: lat, lon: lon)
  if let i = today.firstIndex(where: { $0 > now }) {
    let prev: Date
    if i > 0 { prev = today[i - 1] } else {
      let y = PrayerCalc.times(for: cal.date(byAdding: .day, value: -1, to: now)!, lat: lat, lon: lon)
      prev = y[5]
    }
    return VakitData(date: now, cityName: cityName, times: today, nextIndex: i, nextTime: today[i], prevTime: prev, isTomorrow: false)
  }
  let t2 = PrayerCalc.times(for: cal.date(byAdding: .day, value: 1, to: now)!, lat: lat, lon: lon)
  return VakitData(date: now, cityName: cityName, times: today, nextIndex: 0, nextTime: t2[0], prevTime: today[5], isTomorrow: true)
}

func hhmm(_ d: Date) -> String {
  let f = DateFormatter()
  f.locale = Locale(identifier: "tr_TR")
  f.dateFormat = "HH:mm"
  return f.string(from: d)
}

func hijriShort(_ d: Date) -> String {
  let f = DateFormatter()
  f.calendar = Calendar(identifier: .islamicUmmAlQura)
  f.locale = Locale(identifier: "tr_TR")
  f.dateFormat = "d MMMM y"
  return f.string(from: d)
}

func miladiShort(_ d: Date) -> String {
  let f = DateFormatter()
  f.locale = Locale(identifier: "tr_TR")
  f.dateFormat = "d MMMM EEEE"
  return f.string(from: d)
}

// MARK: Ortak parçalar
struct CityLine: View {
  let name: String
  var size: CGFloat = 11
  var body: some View {
    HStack(spacing: 3) {
      Image(systemName: "location.fill").font(.system(size: size - 2))
      Text(name).font(.system(size: size, weight: .semibold)).lineLimit(1).minimumScaleFactor(0.8)
    }
    .foregroundStyle(MC.gold)
  }
}

struct GoldBar: View {
  let value: Double
  var height: CGFloat = 4
  var body: some View {
    GeometryReader { g in
      ZStack(alignment: .leading) {
        Capsule().fill(Color.white.opacity(0.14))
        Capsule().fill(LinearGradient(colors: [MC.goldDeep, MC.gold], startPoint: .leading, endPoint: .trailing))
          .frame(width: max(height, g.size.width * value))
      }
    }
    .frame(height: height)
  }
}

struct CountdownText: View {
  let to: Date
  let size: CGFloat
  var color: Color = MC.cream
  var body: some View {
    Text(to, style: .timer)
      .font(.system(size: size, weight: .bold, design: .rounded))
      .monospacedDigit()
      .foregroundStyle(color)
      .lineLimit(1)
      .minimumScaleFactor(0.5)
  }
}

/// Hafif cami silüeti (dekor)
struct MosqueSilhouette: Shape {
  func path(in r: CGRect) -> Path {
    var p = Path()
    let w = r.width, h = r.height, b = r.maxY
    p.move(to: CGPoint(x: r.minX, y: b))
    p.addLine(to: CGPoint(x: r.minX + w * 0.16, y: b))
    p.addLine(to: CGPoint(x: r.minX + w * 0.16, y: b - h * 0.62))
    p.addLine(to: CGPoint(x: r.minX + w * 0.18, y: b - h))
    p.addLine(to: CGPoint(x: r.minX + w * 0.20, y: b - h * 0.62))
    p.addLine(to: CGPoint(x: r.minX + w * 0.20, y: b - h * 0.30))
    p.addQuadCurve(to: CGPoint(x: r.minX + w * 0.80, y: b - h * 0.30), control: CGPoint(x: r.midX, y: b - h * 0.95))
    p.addLine(to: CGPoint(x: r.minX + w * 0.80, y: b - h * 0.62))
    p.addLine(to: CGPoint(x: r.minX + w * 0.82, y: b - h))
    p.addLine(to: CGPoint(x: r.minX + w * 0.84, y: b - h * 0.62))
    p.addLine(to: CGPoint(x: r.minX + w * 0.84, y: b))
    p.addLine(to: CGPoint(x: r.maxX, y: b))
    p.closeSubpath()
    return p
  }
}

struct PrayerRow: View {
  let i: Int
  let d: VakitData
  var size: CGFloat = 12.5
  var icons = false
  var body: some View {
    let active = i == d.nextIndex
    HStack(spacing: 6) {
      if icons {
        Image(systemName: PRAYER_ICONS[i]).font(.system(size: size - 1)).frame(width: size + 4)
          .foregroundStyle(active ? MC.ink : MC.gold)
      }
      Text(PRAYER_NAMES[i]).font(.system(size: size, weight: active ? .bold : .medium)).lineLimit(1)
      Spacer(minLength: 2)
      Text(hhmm(d.times[i])).font(.system(size: size, weight: .semibold, design: .rounded)).monospacedDigit().lineLimit(1)
    }
    .foregroundStyle(active ? MC.ink : MC.cream)
    .padding(.horizontal, 8)
    .padding(.vertical, size <= 12 ? 2 : 3)
    .background(
      RoundedRectangle(cornerRadius: 7, style: .continuous)
        .fill(active ? AnyShapeStyle(LinearGradient(colors: [MC.gold, MC.goldDeep], startPoint: .top, endPoint: .bottom)) : AnyShapeStyle(Color.white.opacity(0.06)))
    )
  }
}

// MARK: Ana ekran — Sıradaki Vakit
struct NextSmallView: View {
  let d: VakitData
  var body: some View {
    ZStack(alignment: .bottom) {
      MosqueSilhouette().fill(MC.gold.opacity(0.07)).frame(height: 54).offset(y: 14)
      VStack(alignment: .leading, spacing: 0) {
        CityLine(name: d.cityName)
        Spacer(minLength: 4)
        HStack(spacing: 4) {
          Image(systemName: PRAYER_ICONS[d.nextIndex]).font(.system(size: 12)).foregroundStyle(MC.gold)
          Text("\(d.nextName) vaktine").font(.system(size: 12.5, weight: .semibold)).foregroundStyle(MC.cream.opacity(0.85)).lineLimit(1)
        }
        CountdownText(to: d.nextTime, size: 30).padding(.top, 1)
        GoldBar(value: d.progress).padding(.top, 6)
        HStack {
          Text("Vakit").foregroundStyle(MC.cream.opacity(0.6))
          Spacer()
          Text(hhmm(d.nextTime)).foregroundStyle(MC.gold).monospacedDigit()
        }
        .font(.system(size: 12, weight: .bold)).padding(.top, 6)
      }
    }
  }
}

struct NextMediumView: View {
  let d: VakitData
  var body: some View {
    HStack(spacing: 14) {
      VStack(alignment: .leading, spacing: 0) {
        CityLine(name: d.cityName)
        Text(hijriShort(d.date)).font(.system(size: 10.5)).foregroundStyle(MC.cream.opacity(0.55)).lineLimit(1).padding(.top, 1)
        Spacer(minLength: 4)
        Text("\(d.nextName) vaktine").font(.system(size: 13, weight: .semibold)).foregroundStyle(MC.cream.opacity(0.85))
        CountdownText(to: d.nextTime, size: 32)
        GoldBar(value: d.progress).padding(.top, 6)
      }
      .frame(maxWidth: .infinity, alignment: .leading)
      VStack(spacing: 3) {
        ForEach(0..<6, id: \.self) { i in PrayerRow(i: i, d: d, size: 12) }
      }
      .frame(width: 132)
    }
  }
}

struct LargeView: View {
  let d: VakitData
  var body: some View {
    VStack(alignment: .leading, spacing: 10) {
      HStack(alignment: .firstTextBaseline) {
        CityLine(name: d.cityName, size: 14)
        Spacer()
        Text(hijriShort(d.date)).font(.system(size: 11.5, weight: .medium)).foregroundStyle(MC.cream.opacity(0.6))
      }
      ZStack(alignment: .bottomTrailing) {
        MosqueSilhouette().fill(MC.gold.opacity(0.10)).frame(width: 150, height: 58).offset(x: 10, y: 6)
        VStack(alignment: .leading, spacing: 2) {
          Text(miladiShort(d.date)).font(.system(size: 11)).foregroundStyle(MC.cream.opacity(0.55))
          Text("\(d.nextName) vaktine kalan").font(.system(size: 13.5, weight: .semibold)).foregroundStyle(MC.cream.opacity(0.85))
          CountdownText(to: d.nextTime, size: 40)
          GoldBar(value: d.progress, height: 5).padding(.top, 4)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
      }
      .padding(12)
      .background(RoundedRectangle(cornerRadius: 16, style: .continuous).fill(Color.white.opacity(0.06)))
      .overlay(RoundedRectangle(cornerRadius: 16, style: .continuous).stroke(MC.gold.opacity(0.35), lineWidth: 0.8))
      VStack(spacing: 5) {
        ForEach(0..<6, id: \.self) { i in PrayerRow(i: i, d: d, size: 14, icons: true) }
      }
    }
  }
}

// MARK: Ana ekran — Vakit Listesi
struct ListSmallView: View {
  let d: VakitData
  var body: some View {
    VStack(alignment: .leading, spacing: 3) {
      CityLine(name: d.cityName, size: 10.5).padding(.bottom, 1)
      ForEach(0..<6, id: \.self) { i in PrayerRow(i: i, d: d, size: 11.5) }
    }
  }
}

/// Uzun (orta boy) widget: gün yayı + altı vakit yan yana
struct ArcMediumView: View {
  let d: VakitData
  var body: some View {
    VStack(spacing: 6) {
      HStack {
        CityLine(name: d.cityName)
        Spacer()
        Text("\(d.nextName) ").font(.system(size: 11.5, weight: .semibold)).foregroundStyle(MC.cream.opacity(0.8))
        CountdownText(to: d.nextTime, size: 13, color: MC.gold).frame(maxWidth: 64, alignment: .trailing)
      }
      DayArc(d: d).frame(height: 46)
      HStack(spacing: 3) {
        ForEach(0..<6, id: \.self) { i in
          let active = i == d.nextIndex
          VStack(spacing: 1) {
            Text(PRAYER_SHORT[i]).font(.system(size: 10, weight: active ? .bold : .medium)).lineLimit(1).minimumScaleFactor(0.8)
            Text(hhmm(d.times[i])).font(.system(size: 13, weight: .bold, design: .rounded)).monospacedDigit().lineLimit(1).minimumScaleFactor(0.8)
          }
          .foregroundStyle(active ? MC.ink : MC.cream)
          .frame(maxWidth: .infinity)
          .padding(.vertical, 4)
          .background(RoundedRectangle(cornerRadius: 8, style: .continuous).fill(active ? MC.gold : Color.white.opacity(0.06)))
        }
      }
    }
  }
}

struct DayArc: View {
  let d: VakitData

  private func frac(_ t: Date) -> Double {
    let start = d.times[0].timeIntervalSince1970
    let end = d.times[5].timeIntervalSince1970
    let v = (t.timeIntervalSince1970 - start) / (end - start)
    return min(1, max(0, v))
  }

  private func point(_ f: Double, _ size: CGSize) -> CGPoint {
    let a: Double = Double.pi * (1 - f)
    let rx: Double = Double(size.width) / 2 - 14
    let ry: Double = Double(size.height) - 10
    let x: Double = Double(size.width) / 2 + rx * cos(a)
    let y: Double = Double(size.height) - 4 - ry * sin(a)
    return CGPoint(x: x, y: y)
  }

  private func arcPath(_ size: CGSize) -> Path {
    var p = Path()
    for k in 0...60 {
      let q = point(Double(k) / 60, size)
      if k == 0 { p.move(to: q) } else { p.addLine(to: q) }
    }
    return p
  }

  private func dot(_ i: Int, _ size: CGSize) -> some View {
    let active = i == d.nextIndex
    let r: CGFloat = active ? 8 : 5
    let c: Color = active ? MC.gold : MC.cream.opacity(0.7)
    return Circle().fill(c).frame(width: r, height: r).position(point(frac(d.times[i]), size))
  }

  @ViewBuilder
  private func marker(_ size: CGSize) -> some View {
    if d.date > d.times[0] && d.date < d.times[5] {
      let q = point(frac(d.date), size)
      Circle().fill(MC.gold.opacity(0.25)).frame(width: 18, height: 18).position(q)
      Image(systemName: "sun.max.fill").font(.system(size: 11)).foregroundStyle(MC.gold).position(q)
    } else {
      Image(systemName: "moon.stars.fill").font(.system(size: 12)).foregroundStyle(MC.gold)
        .position(x: size.width / 2, y: size.height * 0.45)
    }
  }

  var body: some View {
    GeometryReader { g in
      ZStack {
        arcPath(g.size).stroke(MC.gold.opacity(0.45), style: StrokeStyle(lineWidth: 1.2, dash: [3, 3]))
        Rectangle().fill(MC.gold.opacity(0.25)).frame(height: 0.8).position(x: g.size.width / 2, y: g.size.height - 3)
        ForEach(0..<6, id: \.self) { i in dot(i, g.size) }
        marker(g.size)
      }
    }
  }
}

// MARK: Kilit ekranı (tek renk görünüm)
struct LockNextRectView: View {
  let d: VakitData
  var body: some View {
    VStack(alignment: .leading, spacing: 2) {
      HStack(spacing: 4) {
        Image(systemName: PRAYER_ICONS[d.nextIndex]).font(.system(size: 12, weight: .semibold))
        Text(d.nextName).font(.system(size: 15, weight: .bold)).lineLimit(1)
        Spacer(minLength: 2)
        Text(hhmm(d.nextTime)).font(.system(size: 15, weight: .bold)).monospacedDigit()
      }
      // Tek Text: ayrı Text olunca sayaç boş yeri kaplıyor, "kaldı" uzağa düşüyordu
      (Text(d.nextTime, style: .timer) + Text(" kaldı"))
        .font(.system(size: 13, weight: .medium)).monospacedDigit().lineLimit(1)
        .multilineTextAlignment(.leading)
        .frame(maxWidth: .infinity, alignment: .leading)
      GoldBar(value: d.progress, height: 3).opacity(0.9)
      Text(d.cityName).font(.system(size: 10.5, weight: .medium)).opacity(0.65).lineLimit(1)
    }
    .foregroundStyle(.white)
  }
}

struct LockAllRectView: View {
  let d: VakitData
  var body: some View {
    VStack(spacing: 3) {
      ForEach([0, 3], id: \.self) { s in
        HStack(spacing: 3) {
          ForEach(s..<(s + 3), id: \.self) { i in
            let active = i == d.nextIndex
            VStack(spacing: 0) {
              Text(PRAYER_SHORT[i]).font(.system(size: 10, weight: active ? .bold : .medium)).lineLimit(1).minimumScaleFactor(0.75)
              Text(hhmm(d.times[i])).font(.system(size: 14, weight: .bold, design: .rounded)).monospacedDigit().lineLimit(1).minimumScaleFactor(0.75)
            }
            .foregroundStyle(active ? Color.black : Color.white)
            .frame(maxWidth: .infinity)
            .padding(.vertical, 2)
            .background(RoundedRectangle(cornerRadius: 6, style: .continuous).fill(active ? Color.white : Color.white.opacity(0.12)))
          }
        }
      }
    }
  }
}

struct LockCircularView: View {
  let d: VakitData
  var body: some View {
    ZStack {
      Circle().stroke(Color.white.opacity(0.22), lineWidth: 4)
      Circle().trim(from: 0, to: d.progress)
        .stroke(Color.white, style: StrokeStyle(lineWidth: 4, lineCap: .round))
        .rotationEffect(.degrees(-90))
      VStack(spacing: 0) {
        Text(d.nextName).font(.system(size: 10, weight: .semibold)).lineLimit(1).minimumScaleFactor(0.7)
        Text(hhmm(d.nextTime)).font(.system(size: 14, weight: .bold, design: .rounded)).monospacedDigit().lineLimit(1).minimumScaleFactor(0.7)
      }
      .padding(6)
    }
    .foregroundStyle(.white)
    .padding(2)
  }
}

struct LockInlineText: View {
  let d: VakitData
  var body: some View {
    Text("\(d.nextName) \(hhmm(d.nextTime)) · ") + Text(d.nextTime, style: .relative)
  }
}

// MARK: Şehir bilinmiyor
struct NoCityHomeView: View {
  var body: some View {
    ZStack(alignment: .bottom) {
      MosqueSilhouette().fill(MC.gold.opacity(0.07)).frame(height: 54).offset(y: 14)
      VStack(alignment: .leading, spacing: 6) {
        Image(systemName: "location.slash.fill").font(.system(size: 20)).foregroundStyle(MC.gold)
        Spacer(minLength: 2)
        Text("Şehir seç").font(.system(size: 19, weight: .bold, design: .rounded)).foregroundStyle(MC.cream).lineLimit(1)
        Text("Konumun bilinmiyor. Dokun, Mihrab açılsın.")
          .font(.system(size: 12, weight: .medium)).foregroundStyle(MC.cream.opacity(0.8))
          .lineLimit(3).fixedSize(horizontal: false, vertical: true)
      }
      .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
    }
  }
}

struct NoCityLockRectView: View {
  var body: some View {
    VStack(alignment: .leading, spacing: 2) {
      HStack(spacing: 4) {
        Image(systemName: "location.slash.fill").font(.system(size: 12, weight: .semibold))
        Text("Şehir seç").font(.system(size: 15, weight: .bold)).lineLimit(1)
      }
      Text("Vakitler için dokun, Mihrab açılsın").font(.system(size: 12, weight: .medium)).lineLimit(2)
    }
    .frame(maxWidth: .infinity, alignment: .leading)
    .foregroundStyle(.white)
  }
}

struct NoCityLockCircularView: View {
  var body: some View {
    VStack(spacing: 1) {
      Image(systemName: "location.slash.fill").font(.system(size: 15, weight: .semibold))
      Text("Şehir seç").font(.system(size: 10, weight: .semibold)).lineLimit(1).minimumScaleFactor(0.7)
    }
    .padding(5)
    .foregroundStyle(.white)
  }
}
