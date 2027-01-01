import Foundation

// Widget'ın hangi şehri göstereceğine karar verir. Yalnızca Foundation kullanır;
// tools/widget-test/main.swift bu kuralları Mac'te sınar.
//
// Kural: gerçek bir şehir bilinmiyorsa nil döner. Asla varsayılan şehre dönülmez,
// çünkü yanlış şehrin namaz vakti doğruymuş gibi görünür.

struct LiveFix: Equatable {
  let lat: Double
  let lon: Double
  let at: Double
}

enum CityResolver {
  static func km(_ aLat: Double, _ aLon: Double, _ bLat: Double, _ bLon: Double) -> Double {
    let r = Double.pi / 180
    let dLat = (bLat - aLat) * r, dLon = (bLon - aLon) * r
    let h = pow(sin(dLat / 2), 2) + cos(aLat * r) * cos(bLat * r) * pow(sin(dLon / 2), 2)
    return 2 * 6371 * asin(min(1, sqrt(h)))
  }

  /// Konuma ad verir: uygulamanın yakındaki adı, yoksa en yakın kayıtlı şehir, o da uzaksa "Konumum"
  static func name(for fix: LiveFix, hints: [SharedCity]) -> String {
    if let h = hints.first(where: { km($0.lat, $0.lon, fix.lat, fix.lon) <= 5 }) { return h.name }
    let best = MIHRAB_CITIES.min { km($0.lat, $0.lon, fix.lat, fix.lon) < km($1.lat, $1.lon, fix.lat, fix.lon) }
    if let b = best, km(b.lat, b.lon, fix.lat, fix.lon) <= 70 { return b.name }
    return "Konumum"
  }

  /// "Otomatik" seçiliyken gösterilecek şehir.
  /// 1) Uygulamada listeden seçilen şehir  2) Widget konumu, uygulamanın konumu ve
  /// widget'ın önceki konumu arasında en yenisi  3) Hiçbiri yoksa nil
  static func resolve(app: SharedCity?, widgetLast: SharedCity?, live: LiveFix?) -> SharedCity? {
    if let app, !app.auto { return app }
    var known = [app, widgetLast].compactMap { $0 }
    if let live {
      let n = name(for: live, hints: known)
      known.insert(SharedCity(name: n, lat: live.lat, lon: live.lon, auto: true, at: live.at), at: 0)
    }
    return known.max { $0.at < $1.at }
  }
}
