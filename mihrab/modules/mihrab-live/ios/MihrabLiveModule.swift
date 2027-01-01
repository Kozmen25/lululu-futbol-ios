import CoreLocation
import ExpoModulesCore
import WidgetKit
#if canImport(ActivityKit)
import ActivityKit
#endif

public class MihrabLiveModule: Module {
  public func definition() -> ModuleDefinition {
    Name("MihrabLive")

    Function("isSupported") { () -> Bool in
      #if canImport(ActivityKit)
      if #available(iOS 16.2, *) { return ActivityAuthorizationInfo().areActivitiesEnabled }
      #endif
      return false
    }

    Function("isRunning") { () -> Bool in
      #if canImport(ActivityKit)
      if #available(iOS 16.2, *) { return !Activity<MihrabVakitAttributes>.activities.isEmpty }
      #endif
      return false
    }

    /// Başlatır ya da varsa günceller. staleAtMs: sıradaki vakit (o anda görünüm yeniden çizilir).
    AsyncFunction("start") { (cityName: String, lat: Double, lon: Double, staleAtMs: Double) -> Bool in
      #if canImport(ActivityKit)
      if #available(iOS 16.2, *) {
        guard ActivityAuthorizationInfo().areActivitiesEnabled else { return false }
        let state = MihrabVakitAttributes.ContentState(cityName: cityName, lat: lat, lon: lon)
        let content = ActivityContent(state: state, staleDate: Date(timeIntervalSince1970: staleAtMs / 1000))
        let running = Activity<MihrabVakitAttributes>.activities
        if let first = running.first {
          await first.update(content)
          for extra in running.dropFirst() { await extra.end(nil, dismissalPolicy: .immediate) }
          return true
        }
        _ = try Activity.request(attributes: MihrabVakitAttributes(title: "Mihrab"), content: content, pushType: nil)
        return true
      }
      #endif
      return false
    }

    AsyncFunction("end") { () in
      #if canImport(ActivityKit)
      if #available(iOS 16.2, *) {
        for a in Activity<MihrabVakitAttributes>.activities { await a.end(nil, dismissalPolicy: .immediate) }
      }
      #endif
    }

    // MARK: Widget'la ortak şehir

    /// Uygulamadaki şehri widget'a geçirir ve widget'ları hemen yeniler. atMs: konumun alındığı an.
    AsyncFunction("setWidgetCity") { (name: String, lat: Double, lon: Double, auto: Bool, atMs: Double) -> Bool in
      let ok = SharedCityStore.write(SharedCity(name: name, lat: lat, lon: lon, auto: auto, at: atMs / 1000), to: .app)
      WidgetCenter.shared.reloadAllTimelines()
      return ok
    }

    /// Uygulamada şehir bilinmiyorsa (yeni kurulum) eski kaydı siler.
    AsyncFunction("clearWidgetCity") { () in
      SharedCityStore.clear()
      WidgetCenter.shared.reloadAllTimelines()
    }

    /// "yok": eklenmiş Mihrab widget'ı yok, "acik"/"kapali": widget'lar konumu kullanabiliyor mu
    /// (iOS Ayarlar'da widget'ları da kapsayan "Kullanırken" seçeneği).
    AsyncFunction("widgetLocationState") { (promise: Promise) in
      WidgetCenter.shared.getCurrentConfigurations { result in
        let any = ((try? result.get()) ?? []).isEmpty == false
        DispatchQueue.main.async {
          promise.resolve(!any ? "yok" : CLLocationManager().isAuthorizedForWidgetUpdates ? "acik" : "kapali")
        }
      }
    }
  }
}
