import AppIntents
import CoreLocation
import SwiftUI
import WidgetKit
import os

let LOG = Logger(subsystem: "com.mihrab.ezanvakti.widget", category: "sehir")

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
  /// "Otomatik": uygulamadaki şehir ya da telefonun konumu. Koordinatı kullanılmaz, CityResolver bulur.
  /// (Kimliği "gps" kalmalı: eklenmiş widget'larda kayıtlı.)
  static let gps = CityEntity(id: "gps", name: "Otomatik (uygulamadaki şehir)", lat: 0, lon: 0)
}

/// Widget'ın kendi konumu. İzin yoksa ya da iOS konum vermezse nil döner.
/// iOS, uzun süre görünmeyen widget'a izin olsa bile konum vermeyebilir.
@MainActor
final class WidgetLocator: NSObject, CLLocationManagerDelegate {
  private let manager = CLLocationManager()
  private var waiting: CheckedContinuation<CLLocation?, Never>?

  static func cached() -> LiveFix? {
    let m = CLLocationManager()
    guard m.isAuthorizedForWidgetUpdates else { return nil }
    return m.location.map(fix)
  }

  static func current() async -> LiveFix? {
    let l = WidgetLocator()
    return await l.fetch().map(fix)
  }

  private static func fix(_ l: CLLocation) -> LiveFix {
    LiveFix(lat: l.coordinate.latitude, lon: l.coordinate.longitude, at: l.timestamp.timeIntervalSince1970)
  }

  private func fetch() async -> CLLocation? {
    guard manager.isAuthorizedForWidgetUpdates else { return nil }
    let last = manager.location
    if let last, -last.timestamp.timeIntervalSinceNow < 600 { return last }
    manager.delegate = self
    manager.desiredAccuracy = kCLLocationAccuracyKilometer
    let fresh = await withCheckedContinuation { (c: CheckedContinuation<CLLocation?, Never>) in
      waiting = c
      manager.requestLocation()
      Task { @MainActor in
        try? await Task.sleep(nanoseconds: 4_000_000_000)
        self.finish(nil)
      }
    }
    return fresh ?? last
  }

  private func finish(_ l: CLLocation?) {
    waiting?.resume(returning: l)
    waiting = nil
  }

  nonisolated func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
    let l = locations.last
    Task { @MainActor in self.finish(l) }
  }

  nonisolated func locationManager(_ manager: CLLocationManager, didFailWithError error: Error) {
    Task { @MainActor in self.finish(nil) }
  }
}

/// Widget'ta elle şehir seçildiyse o; "Otomatik" ise CityResolver. Bilinmiyorsa nil.
func resolveCity(_ selected: CityEntity?, askLocation: Bool) async -> SharedCity? {
  LOG.notice("MIHRAB resolve secili=\(selected?.id ?? "nil", privacy: .public)")
  let chosen = selected ?? .gps
  if chosen.id != "gps" {
    return SharedCity(name: chosen.name, lat: chosen.lat, lon: chosen.lon, auto: false, at: 0)
  }
  let app = SharedCityStore.read(.app)
  if let app, !app.auto { return app }
  let live = askLocation ? await WidgetLocator.current() : await WidgetLocator.cached()
  let found = CityResolver.resolve(app: app, widgetLast: SharedCityStore.read(.widget), live: live)
  // Widget'ın bulduğu konum sonraki yenilemede konum gelmezse kullanılsın
  if let live, let found, found.at == live.at { SharedCityStore.write(found, to: .widget) }
  return found
}

struct CityQuery: EntityStringQuery {
  func entities(for identifiers: [String]) async throws -> [CityEntity] {
    LOG.notice("MIHRAB entities \(identifiers.joined(separator: ","), privacy: .public)")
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
  /// nil: şehir bilinmiyor, vakit gösterilmez
  let d: VakitData?
}

func makeEntry(at now: Date, city: SharedCity?) -> PrayerEntry {
  PrayerEntry(date: now, d: city.map { makeVakitData(at: now, cityName: $0.name, lat: $0.lat, lon: $0.lon) })
}

/// Yalnızca widget galerisindeki önizleme ve yüklenirken gösterilen gri taslak için
let SAMPLE_CITY = SharedCity(name: "Örnek", lat: 39.9334, lon: 32.8597, auto: false, at: 0)

struct Provider: AppIntentTimelineProvider {
  func placeholder(in context: Context) -> PrayerEntry { makeEntry(at: Date(), city: SAMPLE_CITY) }

  func snapshot(for configuration: CityIntent, in context: Context) async -> PrayerEntry {
    let city = await resolveCity(configuration.city, askLocation: false)
    return makeEntry(at: Date(), city: city ?? (context.isPreview ? SAMPLE_CITY : nil))
  }

  func timeline(for configuration: CityIntent, in context: Context) async -> Timeline<PrayerEntry> {
    guard let city = await resolveCity(configuration.city, askLocation: true) else {
      let now = Date()
      return Timeline(entries: [makeEntry(at: now, city: nil)], policy: .after(now.addingTimeInterval(1800)))
    }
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
    if let d = e.d {
      switch family {
      case .systemMedium: NextMediumView(d: d).containerBackground(for: .widget) { MC.bg }
      case .systemLarge: LargeView(d: d).containerBackground(for: .widget) { MC.bg }
      case .accessoryRectangular: LockNextRectView(d: d).containerBackground(for: .widget) { Color.clear }
      case .accessoryCircular:
        ZStack { AccessoryWidgetBackground(); LockCircularView(d: d) }.containerBackground(for: .widget) { Color.clear }
      case .accessoryInline: LockInlineText(d: d).containerBackground(for: .widget) { Color.clear }
      default: NextSmallView(d: d).containerBackground(for: .widget) { MC.bg }
      }
    } else {
      NoCityWidgetView()
    }
  }
}

/// Şehir bilinmiyor: vakit yerine açıklama. Dokununca iOS Mihrab'ı açar.
struct NoCityWidgetView: View {
  @Environment(\.widgetFamily) var family
  var body: some View {
    switch family {
    case .accessoryRectangular: NoCityLockRectView().containerBackground(for: .widget) { Color.clear }
    case .accessoryCircular:
      ZStack { AccessoryWidgetBackground(); NoCityLockCircularView() }.containerBackground(for: .widget) { Color.clear }
    case .accessoryInline: Text("Mihrab: şehir seç").containerBackground(for: .widget) { Color.clear }
    default: NoCityHomeView().containerBackground(for: .widget) { MC.bg }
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
    if let d = e.d {
      switch family {
      case .systemMedium: ArcMediumView(d: d).containerBackground(for: .widget) { MC.bg }
      default: ListSmallView(d: d).containerBackground(for: .widget) { MC.bg }
      }
    } else {
      NoCityWidgetView()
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
      if let d = entry.d {
        LockAllRectView(d: d).containerBackground(for: .widget) { Color.clear }
      } else {
        NoCityWidgetView()
      }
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
