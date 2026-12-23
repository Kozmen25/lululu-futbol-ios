import Foundation
#if canImport(ActivityKit)
import ActivityKit

/// Uygulama ve widget eklentisinde AYNI tanım olmalı (modules/mihrab-live/ios/MihrabVakitAttributes.swift).
@available(iOS 16.1, *)
public struct MihrabVakitAttributes: ActivityAttributes {
  public struct ContentState: Codable, Hashable {
    public var cityName: String
    public var lat: Double
    public var lon: Double
    public init(cityName: String, lat: Double, lon: Double) {
      self.cityName = cityName; self.lat = lat; self.lon = lon
    }
  }
  public var title: String
  public init(title: String) { self.title = title }
}
#endif
