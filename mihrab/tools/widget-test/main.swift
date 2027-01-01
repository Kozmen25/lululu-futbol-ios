// Widget'ın şehir kurallarını sınar: swiftc PrayerCalc WidgetViews Cities SharedCity CityResolver main
import Foundation

NSTimeZone.default = TimeZone(identifier: "Europe/Istanbul")!
var failed = 0
func check(_ name: String, _ ok: Bool, _ detail: String = "") {
  print(ok ? "GEÇTİ " : "KALDI ", name, detail); if !ok { failed += 1 }
}
let ist = SharedCity(name: "İstanbul / Kartal", lat: 40.8886, lon: 29.1856, auto: true, at: 1000)
let brt = SharedCity(name: "Bartın", lat: 41.6344, lon: 32.3375, auto: true, at: 2000)
let liveBartin = LiveFix(lat: 41.6360, lon: 32.3400, at: 3000)

check("izin yok, uygulama hiç açılmadı: şehir yok", CityResolver.resolve(app: nil, widgetLast: nil, live: nil) == nil)
check("izin yalnızca uygulamada: uygulamanın şehri", CityResolver.resolve(app: brt, widgetLast: nil, live: nil) == brt)
check("uygulamada elle Bartın, widget konumu İstanbul: Bartın",
      CityResolver.resolve(app: SharedCity(name: "Bartın", lat: 41.6344, lon: 32.3375, auto: false, at: 0), widgetLast: ist, live: LiveFix(lat: 41.0, lon: 29.0, at: 9999))?.name == "Bartın")
check("İstanbul'dan Bartın'a, uygulama açılmadı, widget konumu var", CityResolver.resolve(app: ist, widgetLast: nil, live: liveBartin)?.name == "Bartın")
check("Bartın'da konum kesildi: son konum kalır", CityResolver.resolve(app: ist, widgetLast: brt, live: nil)?.name == "Bartın")
check("widget eski konum verdi, uygulama daha yeni: uygulama", CityResolver.resolve(app: brt, widgetLast: nil, live: LiveFix(lat: 41.0, lon: 29.0, at: 500))?.name == "Bartın")
check("konum var, uygulama kaydı yok", CityResolver.resolve(app: nil, widgetLast: nil, live: liveBartin)?.name == "Bartın")
check("uygulamanın adı korunur", CityResolver.resolve(app: ist, widgetLast: nil, live: LiveFix(lat: 40.8900, lon: 29.1900, at: 5000))?.name == "İstanbul / Kartal")
check("bilinen şehirlere uzak nokta: uydurma ad yok", CityResolver.name(for: LiveFix(lat: 0, lon: -30, at: 1), hints: []) == "Konumum")

// Kardeşin ekranı: 30 Aralık 14:33
var c = DateComponents(); c.year = 2026; c.month = 12; c.day = 30; c.hour = 14; c.minute = 33
let t = Calendar.current.date(from: c)!
let a = makeVakitData(at: t, cityName: "", lat: 41.0082, lon: 28.9784), b = makeVakitData(at: t, cityName: "", lat: 41.6344, lon: 32.3375)
print("İkindi 30 Aralık: İstanbul", hhmm(a.nextTime), " Bartın", hhmm(b.nextTime))
check("İstanbul ikindi ekrandaki gibi 15:31", hhmm(a.nextTime) == "15:31")
exit(failed == 0 ? 0 : 1)
