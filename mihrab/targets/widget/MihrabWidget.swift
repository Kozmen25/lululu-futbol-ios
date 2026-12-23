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

struct PrayerEntry: TimelineEntry {
  let date: Date
  let d: VakitData
}

func makeEntry(at now: Date, city: CityEntity) -> PrayerEntry {
  PrayerEntry(date: now, d: makeVakitData(at: now, cityName: city.name, lat: city.lat, lon: city.lon))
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
    // İlerleme çubukları ve gün yayı için 15 dakikada bir ara nokta (ilk 6 saat)
    for k in 1...24 { points.append(now.addingTimeInterval(Double(k) * 900)) }
    if let midnight = cal.nextDate(after: now, matching: DateComponents(hour: 0, minute: 0, second: 5), matchingPolicy: .nextTime) {
      points.append(midnight)
    }
    let entries = Array(Set(points)).sorted().map { makeEntry(at: $0, city: city) }
    if (configuration.city ?? .gps).id == "gps" {
      return Timeline(entries: entries, policy: .after(now.addingTimeInterval(3600)))
    }
    return Timeline(entries: entries, policy: .after(now.addingTimeInterval(6 * 3600)))
  }
}

// MARK: - Widget'lar

struct NextWidgetView: View {
  @Environment(\.widgetFamily) var family
  let e: PrayerEntry
  var body: some View {
    switch family {
    case .systemMedium: NextMediumView(d: e.d).containerBackground(for: .widget) { MC.bg }
    case .systemLarge: LargeView(d: e.d).containerBackground(for: .widget) { MC.bg }
    case .accessoryRectangular: LockNextRectView(d: e.d).containerBackground(for: .widget) { Color.clear }
    case .accessoryCircular:
      ZStack { AccessoryWidgetBackground(); LockCircularView(d: e.d) }.containerBackground(for: .widget) { Color.clear }
    case .accessoryInline: LockInlineText(d: e.d).containerBackground(for: .widget) { Color.clear }
    default: NextSmallView(d: e.d).containerBackground(for: .widget) { MC.bg }
    }
  }
}

/// Sıradaki vakit ve geri sayım (eski "MihrabVakit" türü korunur, eklenmiş widget'lar kaybolmaz)
struct MihrabWidget: Widget {
  var body: some WidgetConfiguration {
    AppIntentConfiguration(kind: "MihrabVakit", intent: CityIntent.self, provider: Provider()) { entry in
      NextWidgetView(e: entry)
    }
    .configurationDisplayName("Sıradaki Vakit")
    .description("Sıradaki vakte geri sayım ve bugünün vakitleri. Başka şehir için widget'ı düzenle.")
    .supportedFamilies([.systemSmall, .systemMedium, .systemLarge, .accessoryRectangular, .accessoryCircular, .accessoryInline])
  }
}

struct ListWidgetView: View {
  @Environment(\.widgetFamily) var family
  let e: PrayerEntry
  var body: some View {
    switch family {
    case .systemMedium: ArcMediumView(d: e.d).containerBackground(for: .widget) { MC.bg }
    default: ListSmallView(d: e.d).containerBackground(for: .widget) { MC.bg }
    }
  }
}

/// Vakit listesi ve uzun "gün yayı" widget'ı
struct MihrabListWidget: Widget {
  var body: some WidgetConfiguration {
    AppIntentConfiguration(kind: "MihrabListe", intent: CityIntent.self, provider: Provider()) { entry in
      ListWidgetView(e: entry)
    }
    .configurationDisplayName("Vakit Çizelgesi")
    .description("Altı vakit bir arada; uzun boyda gün yayı ile.")
    .supportedFamilies([.systemSmall, .systemMedium])
  }
}

/// Kilit ekranı: altı vakit (3 x 2)
struct MihrabAllTimesWidget: Widget {
  var body: some WidgetConfiguration {
    AppIntentConfiguration(kind: "MihrabTumVakitler", intent: CityIntent.self, provider: Provider()) { entry in
      LockAllRectView(d: entry.d).containerBackground(for: .widget) { Color.clear }
    }
    .configurationDisplayName("Tüm Vakitler")
    .description("Kilit ekranında bugünün altı vakti; sıradaki vakit vurgulu.")
    .supportedFamilies([.accessoryRectangular])
  }
}

@main
struct MihrabWidgetBundle: WidgetBundle {
  var body: some Widget {
    MihrabWidget()
    MihrabListWidget()
    MihrabAllTimesWidget()
    MihrabLiveActivity()
  }
}
