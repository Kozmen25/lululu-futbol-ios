import Foundation
import Security

// Uygulama ile widget'ın ortak şehir kaydı.
// Uygulama ve widget eklentisinde AYNI dosya olmalı:
//   targets/widget/SharedCity.swift  ve  modules/mihrab-live/ios/SharedCity.swift
//
// Kayıt, iki hedefin de yetkisinde bulunan ortak anahtar zinciri grubunda durur
// (keychain-access-groups). Grup listede ilk sırada olduğu için kSecAttrAccessGroup
// yazılmadan eklenen kayıtlar oraya gider. Kayıt telefondan çıkmaz (ThisDeviceOnly).

struct SharedCity: Codable, Equatable {
  var name: String
  var lat: Double
  var lon: Double
  /// true: konumdan bulundu, false: kullanıcı listeden seçti
  var auto: Bool
  /// Konumun alındığı an (1970'ten bu yana saniye); bilinmiyorsa 0
  var at: Double
}

enum SharedCityStore {
  /// app: uygulamanın yazdığı şehir, widget: widget'ın kendi bulduğu son konum
  enum Slot: String, CaseIterable { case app, widget }

  private static let service = "com.mihrab.ezanvakti.sehir"

  private static func query(_ slot: Slot) -> [String: Any] {
    [
      kSecClass as String: kSecClassGenericPassword,
      kSecAttrService as String: service,
      kSecAttrAccount as String: slot.rawValue,
    ]
  }

  static func read(_ slot: Slot) -> SharedCity? {
    var q = query(slot)
    q[kSecReturnData as String] = true
    q[kSecMatchLimit as String] = kSecMatchLimitOne
    var out: CFTypeRef?
    guard SecItemCopyMatching(q as CFDictionary, &out) == errSecSuccess, let data = out as? Data else { return nil }
    return try? JSONDecoder().decode(SharedCity.self, from: data)
  }

  @discardableResult
  static func write(_ city: SharedCity, to slot: Slot) -> Bool {
    guard let data = try? JSONEncoder().encode(city) else { return false }
    let attrs: [String: Any] = [
      kSecValueData as String: data,
      // Kilit ekranı widget'ı telefon kilitliyken de okuyabilmeli
      kSecAttrAccessible as String: kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly,
    ]
    let status = SecItemUpdate(query(slot) as CFDictionary, attrs as CFDictionary)
    if status == errSecSuccess { return true }
    guard status == errSecItemNotFound else { return false }
    return SecItemAdd(query(slot).merging(attrs) { $1 } as CFDictionary, nil) == errSecSuccess
  }

  static func clear() {
    for slot in Slot.allCases { SecItemDelete(query(slot) as CFDictionary) }
  }
}
