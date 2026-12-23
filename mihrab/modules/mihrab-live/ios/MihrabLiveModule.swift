import ExpoModulesCore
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
  }
}
