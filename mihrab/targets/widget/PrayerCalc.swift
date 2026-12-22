// Diyanet (Turkey) yöntemiyle namaz vakti hesabı.
// adhan-js'teki (uygulamanın kullandığı) algoritmanın birebir Swift karşılığıdır.
import Foundation

enum PrayerCalc {
  private static func d2r(_ d: Double) -> Double { d * .pi / 180 }
  private static func r2d(_ r: Double) -> Double { r * 180 / .pi }
  private static func norm(_ n: Double, _ m: Double) -> Double { n - m * floor(n / m) }
  private static func unwind(_ a: Double) -> Double { norm(a, 360) }
  private static func qshift(_ a: Double) -> Double {
    (a >= -180 && a <= 180) ? a : a - 360 * (a / 360).rounded()
  }

  private static func julianDay(_ y: Int, _ m: Int, _ d: Int) -> Double {
    let Y = m > 2 ? y : y - 1
    let M = m > 2 ? m : m + 12
    let A = Int(Double(Y) / 100)
    let B = Int(Double(2 - A) + Double(Int(Double(A) / 4)))
    let i0 = Int(365.25 * Double(Y + 4716))
    let i1 = Int(30.6001 * Double(M + 1))
    return Double(i0 + i1 + d + B) - 1524.5
  }

  private struct Solar {
    let dec: Double
    let ra: Double
    let st: Double
    init(_ jd: Double) {
      let T = (jd - 2451545.0) / 36525
      let L0 = PrayerCalc.unwind(280.4664567 + 36000.76983 * T + 0.0003032 * T * T)
      let Lp = PrayerCalc.unwind(218.3165 + 481267.8813 * T)
      let Om = PrayerCalc.unwind(125.04452 - 1934.136261 * T + 0.0020708 * T * T + pow(T, 3) / 450000)
      let M = PrayerCalc.unwind(357.52911 + 35999.05029 * T - 0.0001537 * T * T)
      let Mr = PrayerCalc.d2r(M)
      let C1 = (1.914602 - 0.004817 * T - 0.000014 * T * T) * sin(Mr)
      let C = C1 + (0.019993 - 0.000101 * T) * sin(2 * Mr) + 0.000289 * sin(3 * Mr)
      let Om2 = 125.04 - 1934.136 * T
      let Lam = PrayerCalc.d2r(PrayerCalc.unwind(L0 + C - 0.00569 - 0.00478 * sin(PrayerCalc.d2r(Om2))))
      let JD = T * 36525 + 2451545.0
      let Th0 = PrayerCalc.unwind(280.46061837 + 360.98564736629 * (JD - 2451545) + 0.000387933 * T * T - pow(T, 3) / 38710000)
      let dPsiA = -17.2 / 3600 * sin(PrayerCalc.d2r(Om)) - 1.32 / 3600 * sin(2 * PrayerCalc.d2r(L0))
      let dPsi = dPsiA - 0.23 / 3600 * sin(2 * PrayerCalc.d2r(Lp)) + 0.21 / 3600 * sin(2 * PrayerCalc.d2r(Om))
      let dEpsA = 9.2 / 3600 * cos(PrayerCalc.d2r(Om)) + 0.57 / 3600 * cos(2 * PrayerCalc.d2r(L0))
      let dEps = dEpsA + 0.1 / 3600 * cos(2 * PrayerCalc.d2r(Lp)) - 0.09 / 3600 * cos(2 * PrayerCalc.d2r(Om))
      let E0 = 23.439291 - 0.013004167 * T - 0.0000001639 * T * T + 0.0000005036 * pow(T, 3)
      let Eapp = PrayerCalc.d2r(E0 + 0.00256 * cos(PrayerCalc.d2r(Om2)))
      dec = PrayerCalc.r2d(asin(sin(Eapp) * sin(Lam)))
      ra = PrayerCalc.unwind(PrayerCalc.r2d(atan2(cos(Eapp) * sin(Lam), cos(Lam))))
      st = Th0 + dPsi * 3600 * cos(PrayerCalc.d2r(E0 + dEps)) / 3600
    }
  }

  private static func interp(_ y2: Double, _ y1: Double, _ y3: Double, _ n: Double) -> Double {
    let a = y2 - y1, b = y3 - y2, c = b - a
    return y2 + n / 2 * (a + b + n * c)
  }
  private static func interpA(_ y2: Double, _ y1: Double, _ y3: Double, _ n: Double) -> Double {
    let a = unwind(y2 - y1), b = unwind(y3 - y2), c = b - a
    return y2 + n / 2 * (a + b + n * c)
  }
  private static func altitude(_ phi: Double, _ dl: Double, _ H: Double) -> Double {
    r2d(asin(sin(d2r(phi)) * sin(d2r(dl)) + cos(d2r(phi)) * cos(d2r(dl)) * cos(d2r(H))))
  }

  private struct SolarTime {
    let lat: Double, lon: Double
    let s: Solar, p: Solar, n: Solar
    let m0: Double
    let transit: Double
    init(y: Int, m: Int, d: Int, lat: Double, lon: Double) {
      self.lat = lat; self.lon = lon
      let jd = PrayerCalc.julianDay(y, m, d)
      s = Solar(jd); p = Solar(jd - 1); n = Solar(jd + 1)
      let Lw = -lon
      var mm = PrayerCalc.norm((s.ra + Lw - s.st) / 360, 1)
      let exp = PrayerCalc.norm((12.0 - lon / 15.0) / 24.0, 1)
      if mm - exp > 0.5 { mm -= 1 } else if exp - mm > 0.5 { mm += 1 }
      m0 = mm
      let Th = PrayerCalc.unwind(s.st + 360.985647 * mm)
      let a = PrayerCalc.unwind(PrayerCalc.interpA(s.ra, p.ra, n.ra, mm))
      let H = PrayerCalc.qshift(Th - Lw - a)
      transit = (mm + H / -360) * 24
    }
    func hourAngle(_ h0: Double, after: Bool) -> Double {
      let Lw = -lon
      let d2 = s.dec
      let t1 = sin(PrayerCalc.d2r(h0)) - sin(PrayerCalc.d2r(lat)) * sin(PrayerCalc.d2r(d2))
      let t2 = cos(PrayerCalc.d2r(lat)) * cos(PrayerCalc.d2r(d2))
      let H0 = PrayerCalc.r2d(acos(t1 / t2))
      let m = after ? m0 + H0 / 360 : m0 - H0 / 360
      let Th = PrayerCalc.unwind(s.st + 360.985647 * m)
      let a = PrayerCalc.unwind(PrayerCalc.interpA(s.ra, p.ra, n.ra, m))
      let dl = PrayerCalc.interp(s.dec, p.dec, n.dec, m)
      let H = Th - Lw - a
      let h = PrayerCalc.altitude(lat, dl, H)
      let dm = (h - h0) / (360 * cos(PrayerCalc.d2r(dl)) * cos(PrayerCalc.d2r(lat)) * sin(PrayerCalc.d2r(H)))
      return (m + dm) * 24
    }
    func afternoon(_ shadow: Double) -> Double {
      let ang = PrayerCalc.r2d(atan(1.0 / (shadow + tan(PrayerCalc.d2r(abs(lat - s.dec))))))
      return hourAngle(ang, after: true)
    }
  }

  private static var utc: Calendar = {
    var c = Calendar(identifier: .gregorian)
    c.timeZone = TimeZone(identifier: "UTC")!
    return c
  }()

  private static func toDate(_ y: Int, _ m: Int, _ d: Int, _ hours: Double) -> Date {
    let base = utc.date(from: DateComponents(year: y, month: m, day: d))!
    let h = floor(hours)
    let mi = floor((hours - h) * 60)
    let se = floor((hours - (h + mi / 60)) * 3600)
    return base.addingTimeInterval(h * 3600 + mi * 60 + se)
  }

  private static func roundMinute(_ t: Date) -> Date {
    let whole = floor(t.timeIntervalSince1970)
    let s = Int(whole) % 60
    let off = s >= 30 ? 60 - s : -s
    return Date(timeIntervalSince1970: whole + Double(off))
  }

  /// [İmsak, Güneş, Öğle, İkindi, Akşam, Yatsı]
  static func times(for day: Date, lat: Double, lon: Double) -> [Date] {
    let cal = Calendar.current
    let c = cal.dateComponents([.year, .month, .day], from: day)
    let y = c.year!, m = c.month!, d = c.day!
    let st = SolarTime(y: y, m: m, d: d, lat: lat, lon: lon)
    let tomorrow = cal.date(byAdding: .day, value: 1, to: day)!
    let tc = cal.dateComponents([.year, .month, .day], from: tomorrow)
    let st2 = SolarTime(y: tc.year!, m: tc.month!, d: tc.day!, lat: lat, lon: lon)

    let dhuhr = toDate(y, m, d, st.transit)
    let sunrise = toDate(y, m, d, st.hourAngle(-50.0 / 60.0, after: false))
    let sunset = toDate(y, m, d, st.hourAngle(-50.0 / 60.0, after: true))
    let asr = toDate(y, m, d, st.afternoon(1))
    let sunrise2 = toDate(tc.year!, tc.month!, tc.day!, st2.hourAngle(-50.0 / 60.0, after: false))
    let night = sunrise2.timeIntervalSince(sunset)

    var fajr = toDate(y, m, d, st.hourAngle(-18, after: false))
    let safeFajr = sunrise.addingTimeInterval(-0.5 * night)
    if fajr.timeIntervalSince1970.isNaN || safeFajr > fajr { fajr = safeFajr }
    var isha = toDate(y, m, d, st.hourAngle(-17, after: true))
    let safeIsha = sunset.addingTimeInterval(0.5 * night)
    if isha.timeIntervalSince1970.isNaN || safeIsha < isha { isha = safeIsha }

    func adj(_ t: Date, _ minutes: Double) -> Date { roundMinute(t.addingTimeInterval(minutes * 60)) }
    return [adj(fajr, 0), adj(sunrise, -7), adj(dhuhr, 5), adj(asr, 4), adj(sunset, 7), adj(isha, 0)]
  }
}
