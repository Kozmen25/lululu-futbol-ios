import AppIntents
import CoreLocation
import SwiftUI
import WidgetKit

// MARK: - Şehir seçimi (widget'ı düzenle)

struct CityEntity: AppEntity {
  let id: String
  let name: String
  let lat: Double
  let lon: Double

  static var typeDisplayRepresentation: TypeDisplayRepresentation = "Şehir"
  static var defaultQuery = CityQuery()
  var displayRepresentation: DisplayRepresentation { DisplayRepresentation(title: "\(name)") }

  init(_ c: MihrabCity) { id = c.id; name = c.name; lat = c.lat; lon = c.lon }
  init(id: String, name: String, lat: Double, lon: Double) {
    self.id = id; self.name = name; self.lat = lat; self.lon = lon
  }
  static let istanbul = CityEntity(MIHRAB_CITIES[0])
  /// "Konumum": telefonun konumu (uygulamaya verilen konum izniyle)
  static let gps = CityEntity(id: "gps", name: "Konumum", lat: MIHRAB_CITIES[0].lat, lon: MIHRAB_CITIES[0].lon)
}

/// Widget için son bilinen konumu ve en yakın şehir adını verir.
func resolveCity(_ selected: CityEntity?) -> CityEntity {
  let chosen = selected ?? .gps
  guard chosen.id == "gps" else { return chosen }
  let manager = CLLocationManager()
  guard let loc = manager.location else { return .istanbul }
  let lat = loc.coordinate.latitude, lon = loc.coordinate.longitude
  var best = MIHRAB_CITIES[0]
  var bestD = Double.greatestFiniteMagnitude
  for c in MIHRAB_CITIES {
    let d = (c.lat - lat) * (c.lat - lat) + (c.lon - lon) * (c.lon - lon)
    if d < bestD { bestD = d; best = c }
  }
  return CityEntity(id: "gps", name: best.name, lat: lat, lon: lon)
}

struct CityQuery: EntityStringQuery {
  func entities(for identifiers: [String]) async throws -> [CityEntity] {
    var out = MIHRAB_CITIES.filter { identifiers.contains($0.id) }.map(CityEntity.init)
    if identifiers.contains("gps") { out.insert(.gps, at: 0) }
    return out
  }
  func entities(matching string: String) async throws -> [CityEntity] {
    let q = string.lowercased(with: Locale(identifier: "tr_TR"))
    return MIHRAB_CITIES
      .filter { $0.name.lowercased(with: Locale(identifier: "tr_TR")).contains(q) }
      .map(CityEntity.init)
  }
  func suggestedEntities() async throws -> [CityEntity] { [.gps] + MIHRAB_CITIES.map(CityEntity.init) }
  func defaultResult() async -> CityEntity? { .gps }
}

struct CityIntent: WidgetConfigurationIntent {
  static var title: LocalizedStringResource = "Şehir"
  static var description = IntentDescription("Vakitlerin gösterileceği şehri seç.")
  @Parameter(title: "Şehir") var city: CityEntity?
}

// MARK: - Zaman çizelgesi

let PRAYER_NAMES = ["İmsak", "Güneş", "Öğle", "İkindi", "Akşam", "Yatsı"]

struct PrayerEntry: TimelineEntry {
  let date: Date
  let cityName: String
  let times: [Date]      // bugünün 6 vakti
  let nextIndex: Int     // 0...5
  let nextTime: Date
}

func makeEntry(at now: Date, city: CityEntity) -> PrayerEntry {
  let today = PrayerCalc.times(for: now, lat: city.lat, lon: city.lon)
  if let i = today.firstIndex(where: { $0 > now }) {
    return PrayerEntry(date: now, cityName: city.name, times: today, nextIndex: i, nextTime: today[i])
  }
  let tomorrow = Calendar.current.date(byAdding: .day, value: 1, to: now)!
  let t2 = PrayerCalc.times(for: tomorrow, lat: city.lat, lon: city.lon)
  return PrayerEntry(date: now, cityName: city.name, times: today, nextIndex: 0, nextTime: t2[0])
}

struct Provider: AppIntentTimelineProvider {
  func placeholder(in context: Context) -> PrayerEntry { makeEntry(at: Date(), city: .istanbul) }

  func snapshot(for configuration: CityIntent, in context: Context) async -> PrayerEntry {
    makeEntry(at: Date(), city: resolveCity(configuration.city))
  }

  func timeline(for configuration: CityIntent, in context: Context) async -> Timeline<PrayerEntry> {
    let city = resolveCity(configuration.city)
    let now = Date()
    var points: [Date] = [now]
    let cal = Calendar.current
    for offset in 0..<2 {
      let day = cal.date(byAdding: .day, value: offset, to: now)!
      for t in PrayerCalc.times(for: day, lat: city.lat, lon: city.lon) where t > now {
        points.append(t.addingTimeInterval(1))
      }
    }
    // gece yarısı: tarih ve vakit listesi yenilensin
    if let midnight = cal.nextDate(after: now, matching: DateComponents(hour: 0, minute: 0, second: 5), matchingPolicy: .nextTime) {
      points.append(midnight)
    }
    let entries = points.sorted().map { makeEntry(at: $0, city: city) }
    // Konumum seçiliyse en geç 1 saatte bir konumu tazele
    if (configuration.city ?? .gps).id == "gps" {
      return Timeline(entries: entries, policy: .after(now.addingTimeInterval(3600)))
    }
    return Timeline(entries: entries, policy: .atEnd)
  }
}

// MARK: - Görünümler

/// Gece mavisi zemin (uygulamanın gece modu ile aynı)
let SUNSET = LinearGradient(
  colors: [Color(red: 0.09, green: 0.16, blue: 0.35), Color(red: 0.04, green: 0.09, blue: 0.21), Color(red: 0.02, green: 0.04, blue: 0.12)],
  startPoint: .topLeading, endPoint: .bottomTrailing)
let CREAM = Color(red: 1.0, green: 0.97, blue: 0.91)
let GOLD = Color(red: 0.89, green: 0.76, blue: 0.48)

func hhmm(_ d: Date) -> String {
  let f = DateFormatter()
  f.locale = Locale(identifier: "tr_TR")
  f.dateFormat = "HH:mm"
  return f.string(from: d)
}

struct SmallView: View {
  let e: PrayerEntry
  var body: some View {
    VStack(alignment: .leading, spacing: 2) {
      HStack(spacing: 4) {
        Image(systemName: "location.fill").font(.system(size: 9))
        Text(e.cityName).font(.system(size: 11, weight: .semibold)).lineLimit(1)
      }.foregroundStyle(GOLD)
      Spacer(minLength: 0)
      Text("\(PRAYER_NAMES[e.nextIndex]) vaktine").font(.system(size: 12, weight: .semibold)).foregroundStyle(CREAM.opacity(0.9))
      Text(e.nextTime, style: .timer)
        .font(.system(size: 28, weight: .heavy, design: .rounded)).monospacedDigit()
        .foregroundStyle(CREAM).minimumScaleFactor(0.6).lineLimit(1)
      Text("Vakit \(hhmm(e.nextTime))").font(.system(size: 12, weight: .bold)).foregroundStyle(GOLD)
    }
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
  }
}

struct MediumView: View {
  let e: PrayerEntry
  var body: some View {
    HStack(spacing: 12) {
      VStack(alignment: .leading, spacing: 2) {
        HStack(spacing: 4) {
          Image(systemName: "location.fill").font(.system(size: 9))
          Text(e.cityName).font(.system(size: 11, weight: .semibold)).lineLimit(1)
        }.foregroundStyle(GOLD)
        Spacer(minLength: 0)
        Text("\(PRAYER_NAMES[e.nextIndex]) vaktine").font(.system(size: 12, weight: .semibold)).foregroundStyle(CREAM.opacity(0.9))
        Text(e.nextTime, style: .timer)
          .font(.system(size: 30, weight: .heavy, design: .rounded)).monospacedDigit()
          .foregroundStyle(CREAM).minimumScaleFactor(0.6).lineLimit(1)
        Text("Vakit \(hhmm(e.nextTime))").font(.system(size: 12, weight: .bold)).foregroundStyle(GOLD)
      }
      .frame(maxWidth: .infinity, alignment: .leading)

      VStack(spacing: 3) {
        ForEach(0..<6, id: \.self) { i in
          let active = i == e.nextIndex && Calendar.current.isDate(e.nextTime, inSameDayAs: e.date)
          HStack {
            Text(PRAYER_NAMES[i]).font(.system(size: 12, weight: active ? .heavy : .medium))
            Spacer()
            Text(hhmm(e.times[i])).font(.system(size: 12, weight: active ? .heavy : .semibold)).monospacedDigit()
          }
          .foregroundStyle(active ? Color(red: 0.04, green: 0.09, blue: 0.21) : CREAM)
          .padding(.horizontal, 7).padding(.vertical, 2)
          .background(RoundedRectangle(cornerRadius: 6).fill(active ? GOLD : Color.white.opacity(0.10)))
        }
      }
      .frame(width: 128)
    }
  }
}

struct RectView: View {
  let e: PrayerEntry
  var body: some View {
    VStack(alignment: .leading, spacing: 1) {
      Text("\(PRAYER_NAMES[e.nextIndex]) \(hhmm(e.nextTime))").font(.system(size: 15, weight: .bold))
      HStack(spacing: 3) {
        Text(e.nextTime, style: .timer).monospacedDigit()
        Text("kaldı")
      }.font(.system(size: 13, weight: .medium))
      Text(e.cityName).font(.system(size: 11)).opacity(0.7).lineLimit(1)
    }
    .frame(maxWidth: .infinity, alignment: .leading)
  }
}

struct CircularView: View {
  let e: PrayerEntry
  var body: some View {
    ZStack {
      AccessoryWidgetBackground()
      VStack(spacing: 0) {
        Text(PRAYER_NAMES[e.nextIndex]).font(.system(size: 10, weight: .semibold)).minimumScaleFactor(0.7)
        Text(hhmm(e.nextTime)).font(.system(size: 14, weight: .bold)).monospacedDigit().minimumScaleFactor(0.7)
      }
    }
  }
}

struct MihrabWidgetView: View {
  @Environment(\.widgetFamily) var family
  let e: PrayerEntry
  var body: some View {
    switch family {
    case .systemMedium: MediumView(e: e).containerBackground(for: .widget) { SUNSET }
    case .accessoryRectangular: RectView(e: e).containerBackground(for: .widget) { Color.clear }
    case .accessoryCircular: CircularView(e: e).containerBackground(for: .widget) { Color.clear }
    case .accessoryInline:
      Text("\(PRAYER_NAMES[e.nextIndex]) \(hhmm(e.nextTime))").containerBackground(for: .widget) { Color.clear }
    default: SmallView(e: e).containerBackground(for: .widget) { SUNSET }
    }
  }
}

struct MihrabWidget: Widget {
  var body: some WidgetConfiguration {
    AppIntentConfiguration(kind: "MihrabVakit", intent: CityIntent.self, provider: Provider()) { entry in
      MihrabWidgetView(e: entry)
    }
    .configurationDisplayName("Namaz Vakitleri")
    .description("Bulunduğun yerin vakitleri ve sıradaki ezana geri sayım. Başka şehir için widget'ı düzenle.")
    .supportedFamilies([.systemSmall, .systemMedium, .accessoryRectangular, .accessoryCircular, .accessoryInline])
  }
}

@main
struct MihrabWidgetBundle: WidgetBundle {
  var body: some Widget {
    MihrabWidget()
    MihrabAllTimesWidget()
    MihrabLiveActivity()
  }
}
