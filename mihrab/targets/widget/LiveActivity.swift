import ActivityKit
import SwiftUI
import WidgetKit

// MARK: - Kilit ekranında vakitler (Canlı Etkinlik)
// Vakitler görünüm çizilirken PrayerCalc ile o anki saate göre hesaplanır.

struct LiveSchedule {
  let times: [Date]
  let nextIndex: Int   // 0...5, bugünün sıradaki vakti; yarının imsakı ise -1
  let nextTime: Date
}

func liveSchedule(_ s: MihrabVakitAttributes.ContentState, now: Date = Date()) -> LiveSchedule {
  let today = PrayerCalc.times(for: now, lat: s.lat, lon: s.lon)
  if let i = today.firstIndex(where: { $0 > now }) {
    return LiveSchedule(times: today, nextIndex: i, nextTime: today[i])
  }
  let tomorrow = Calendar.current.date(byAdding: .day, value: 1, to: now)!
  let t2 = PrayerCalc.times(for: tomorrow, lat: s.lat, lon: s.lon)
  return LiveSchedule(times: t2, nextIndex: 0, nextTime: t2[0])
}

func hijriText(_ d: Date) -> String {
  let f = DateFormatter()
  f.calendar = Calendar(identifier: .islamicUmmAlQura)
  f.locale = Locale(identifier: "tr_TR")
  f.dateFormat = "d MMMM y"
  return f.string(from: d)
}

let NAVY_BG = Color(red: 0.05, green: 0.09, blue: 0.22)
let LIVE_GOLD = Color(red: 0.89, green: 0.76, blue: 0.48)

struct LiveTimesRow: View {
  let sch: LiveSchedule
  var compact = false
  var body: some View {
    HStack(spacing: 0) {
      ForEach(0..<6, id: \.self) { i in
        let active = i == sch.nextIndex
        VStack(spacing: 2) {
          Text(PRAYER_NAMES[i]).font(.system(size: compact ? 10 : 11.5, weight: active ? .bold : .medium))
          Text(hhmm(sch.times[i])).font(.system(size: compact ? 12 : 14, weight: .bold)).monospacedDigit()
        }
        .foregroundStyle(active ? LIVE_GOLD : Color.white.opacity(0.92))
        .frame(maxWidth: .infinity)
        .padding(.vertical, 4)
        .background(RoundedRectangle(cornerRadius: 8).fill(active ? LIVE_GOLD.opacity(0.16) : Color.clear))
      }
    }
  }
}

struct LiveLockView: View {
  let state: MihrabVakitAttributes.ContentState
  var body: some View {
    let now = Date()
    let sch = liveSchedule(state, now: now)
    VStack(spacing: 8) {
      HStack(alignment: .center) {
        Image(systemName: "location.fill").font(.system(size: 11)).foregroundStyle(LIVE_GOLD)
        Text(state.cityName).font(.system(size: 15, weight: .semibold)).foregroundStyle(.white).lineLimit(1)
        Text("· \(hijriText(now))").font(.system(size: 12)).foregroundStyle(.white.opacity(0.65)).lineLimit(1)
        Spacer(minLength: 6)
        Text(PRAYER_NAMES[sch.nextIndex]).font(.system(size: 12, weight: .semibold)).foregroundStyle(.white.opacity(0.8))
        Text(timerInterval: now...max(sch.nextTime, now.addingTimeInterval(1)), countsDown: true)
          .font(.system(size: 16, weight: .bold)).monospacedDigit().foregroundStyle(LIVE_GOLD)
          .frame(maxWidth: 80, alignment: .trailing)
      }
      LiveTimesRow(sch: sch)
    }
    .padding(.horizontal, 14).padding(.vertical, 12)
  }
}

struct MihrabLiveActivity: Widget {
  var body: some WidgetConfiguration {
    ActivityConfiguration(for: MihrabVakitAttributes.self) { ctx in
      LiveLockView(state: ctx.state)
        .activityBackgroundTint(NAVY_BG)
        .activitySystemActionForegroundColor(LIVE_GOLD)
    } dynamicIsland: { ctx in
      let now = Date()
      let sch = liveSchedule(ctx.state, now: now)
      let until = max(sch.nextTime, now.addingTimeInterval(1))
      return DynamicIsland {
        DynamicIslandExpandedRegion(.leading) {
          Label(ctx.state.cityName, systemImage: "location.fill")
            .font(.system(size: 13, weight: .semibold)).foregroundStyle(LIVE_GOLD).lineLimit(1)
        }
        DynamicIslandExpandedRegion(.trailing) {
          Text(timerInterval: now...until, countsDown: true)
            .font(.system(size: 15, weight: .bold)).monospacedDigit().foregroundStyle(LIVE_GOLD)
            .frame(maxWidth: 80, alignment: .trailing)
        }
        DynamicIslandExpandedRegion(.bottom) { LiveTimesRow(sch: sch, compact: true) }
      } compactLeading: {
        Text(PRAYER_NAMES[sch.nextIndex]).font(.system(size: 12, weight: .semibold)).foregroundStyle(LIVE_GOLD)
      } compactTrailing: {
        Text(timerInterval: now...until, countsDown: true)
          .font(.system(size: 12, weight: .semibold)).monospacedDigit().frame(maxWidth: 46)
      } minimal: {
        Image(systemName: "moon.stars.fill").foregroundStyle(LIVE_GOLD)
      }
    }
  }
}

// MARK: - Kilit ekranı: tüm vakitler (dikdörtgen)

struct AllTimesRectView: View {
  let e: PrayerEntry
  var body: some View {
    VStack(alignment: .leading, spacing: 2) {
      HStack(spacing: 4) {
        Text(e.cityName).font(.system(size: 11, weight: .semibold)).lineLimit(1)
        Spacer(minLength: 2)
        Text("\(PRAYER_NAMES[e.nextIndex]) ").font(.system(size: 11, weight: .bold))
        Text(e.nextTime, style: .timer).font(.system(size: 11, weight: .bold)).monospacedDigit()
          .frame(maxWidth: 52, alignment: .trailing)
      }
      ForEach([0, 3], id: \.self) { start in
        HStack(spacing: 4) {
          ForEach(start..<(start + 3), id: \.self) { i in
            let active = i == e.nextIndex
            HStack(spacing: 2) {
              Text(String(PRAYER_NAMES[i].prefix(3))).font(.system(size: 10.5, weight: active ? .heavy : .regular))
              Text(hhmm(e.times[i])).font(.system(size: 11.5, weight: active ? .heavy : .semibold)).monospacedDigit()
            }
            .frame(maxWidth: .infinity, alignment: .leading)
          }
        }
      }
    }
    .frame(maxWidth: .infinity, alignment: .leading)
  }
}

struct MihrabAllTimesWidget: Widget {
  var body: some WidgetConfiguration {
    AppIntentConfiguration(kind: "MihrabTumVakitler", intent: CityIntent.self, provider: Provider()) { entry in
      AllTimesRectView(e: entry).containerBackground(for: .widget) { Color.clear }
    }
    .configurationDisplayName("Tüm Vakitler")
    .description("Kilit ekranında bugünün altı vakti ve sıradaki vakte kalan süre.")
    .supportedFamilies([.accessoryRectangular])
  }
}
