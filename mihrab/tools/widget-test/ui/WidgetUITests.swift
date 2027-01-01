// Simülatörde gerçek widget'ı ana ekrana ve kilit ekranına ekleyip şehir kurallarını dener.
// Adımlar arasındaki konum/izin değişikliklerini calistir.sh yapar.
import XCTest

final class WidgetUITests: XCTestCase {
  let sb = XCUIApplication(bundleIdentifier: "com.apple.springboard")
  let app = XCUIApplication(bundleIdentifier: "com.mihrab.ezanvakti")
  let out = "/tmp/widget-test"

  override func setUp() { continueAfterFailure = true }

  func shot(_ name: String) {
    try? XCUIScreen.main.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: "\(out)/\(name).png"))
    print("EKRAN", name)
  }
  func dump(_ name: String) {
    try? sb.debugDescription.write(toFile: "\(out)/\(name).txt", atomically: true, encoding: .utf8)
  }
  func wait(_ s: Double) { RunLoop.current.run(until: Date().addingTimeInterval(s)) }

  @discardableResult
  func tapAny(_ q: [XCUIElement], timeout: Double = 6) -> Bool {
    let end = Date().addingTimeInterval(timeout)
    while Date() < end {
      for e in q where e.exists { if e.isHittable { e.tap() } else { e.coordinate(withNormalizedOffset: .init(dx: 0.5, dy: 0.5)).tap() }; return true }
      wait(0.4)
    }
    return false
  }
  func named(_ root: XCUIApplication, _ label: String) -> [XCUIElement] {
    [root.buttons[label].firstMatch, root.staticTexts[label].firstMatch, root.otherElements[label].firstMatch]
  }
  func containing(_ root: XCUIApplication, _ t: String) -> XCUIElement {
    root.descendants(matching: .any).matching(NSPredicate(format: "label CONTAINS %@ AND elementType IN %@", t,
      [XCUIElement.ElementType.button.rawValue, XCUIElement.ElementType.staticText.rawValue, XCUIElement.ElementType.cell.rawValue, XCUIElement.ElementType.other.rawValue])).element(boundBy: 0)
  }
  /// Açılan sistem izin pencerelerini yanıtlar
  func answerAlerts(_ labels: [String]) {
    for _ in 0..<3 {
      let a = sb.alerts.firstMatch
      guard a.waitForExistence(timeout: 2) else { return }
      shot("izin-\(Int(Date().timeIntervalSince1970))")
      var done = false
      for l in labels where a.buttons[l].exists { a.buttons[l].tap(); done = true; break }
      if !done { a.buttons.element(boundBy: a.buttons.count - 1).tap() }
      wait(1)
    }
  }
  func goHome() { XCUIDevice.shared.press(.home); wait(1); XCUIDevice.shared.press(.home); wait(1.5) }

  func test1_anaEkranaEkle() {
    goHome()
    sb.coordinate(withNormalizedOffset: .init(dx: 0.5, dy: 0.62)).press(forDuration: 2.5)
    wait(1); dump("a-duzenle"); shot("a-duzenle")
    tapAny(named(sb, "Edit")); wait(1)
    XCTAssertTrue(tapAny(named(sb, "Add Widget"))); wait(2); shot("a-galeri")
    let f = sb.searchFields.firstMatch
    if f.waitForExistence(timeout: 5) { f.tap(); wait(1); f.typeText("Mihrab"); wait(2)
      // Yeni kurulan uygulamanın widget'ları galeriye gecikmeli düşer
      for _ in 0..<6 where sb.staticTexts.matching(NSPredicate(format: "label BEGINSWITH 'No Results'")).firstMatch.exists {
        wait(8); f.typeText(XCUIKeyboardKey.delete.rawValue); wait(1); f.typeText("b"); wait(2)
      }
    }
    dump("a-arama"); shot("a-arama")
    let hit = sb.descendants(matching: .any).matching(NSPredicate(format: "label BEGINSWITH 'Mihrab' AND elementType != %d", XCUIElement.ElementType.icon.rawValue))
    tapAny([sb.collectionViews.cells.matching(NSPredicate(format: "label BEGINSWITH 'Mihrab'")).firstMatch, hit.firstMatch]); wait(2)
    dump("a-secim"); shot("a-secim")
    let add = sb.buttons.matching(NSPredicate(format: "label CONTAINS 'Add Widget'"))
    tapAny([add.element(boundBy: max(0, add.count - 1))]); wait(2)
    shot("a-eklendi")
    tapAny(named(sb, "Done")); wait(2)
    answerAlerts(["Don’t Allow", "Don't Allow"])
    goHome(); wait(4); shot("1-ana-ekran"); dump("1-ana-ekran")
  }

  func openApp() {
    app.launch(); wait(5)
    answerAlerts(["Allow While Using App", "Don’t Allow", "Don't Allow"])
    tapAny(named(app, "Geç"), timeout: 4); wait(1)
    answerAlerts(["Don’t Allow", "Don't Allow"])
  }

  /// İzin kapalı: uygulama İstanbul göstermemeli; listeden Bartın seçilince widget Bartın olmalı
  func test2_listedenBartin() {
    openApp(); shot("2a-uygulama-sehir-yok")
    XCTAssertFalse(app.staticTexts["İstanbul"].exists)
    // Simge yazıyla birlikte tek etiket olduğu için "içerir" ile aranır
    XCTAssertTrue(tapAny([containing(app, "Listeden seç")])); wait(1.5)
    let f = app.textFields.firstMatch
    if f.waitForExistence(timeout: 4) { f.tap(); wait(1); for ch in "Bart" { app.typeText(String(ch)); wait(0.3) } }
    wait(1); shot("2a2-liste"); tapAny([containing(app, "Bartın")]); wait(2)
    XCTAssertTrue(containing(app, "Bartın").exists)
    XCTAssertFalse(app.textFields.firstMatch.exists, "liste kapanmadı")
    shot("2b-uygulama-bartin")
    goHome(); wait(4); shot("2c-widget-bartin"); dump("2c-widget-bartin")
  }

  /// Konum izinliyken uygulamayı açar, ana ekrana döner
  func test3_uygulamayiAc() {
    openApp(); wait(6); shot("3-uygulama"); goHome(); wait(5); shot("3-widget"); dump("3-widget")
  }

  func test4_ayarlar() {
    openApp(); wait(2)
    tapAny([app.buttons.matching(NSPredicate(format: "label CONTAINS 'Ayarlar'")).firstMatch] + named(app, "Ayarlar")); wait(1.5)
    shot("4a-ayarlar")
    for i in 0..<5 { app.swipeUp(); wait(0.8); shot("4b-ayarlar-\(i)") }
  }

  func test5_kilitEkrani() {
    goHome()
    XCUIDevice.shared.perform(NSSelectorFromString("pressLockButton")); wait(2)
    XCUIDevice.shared.press(.home); wait(2); shot("5a-kilit")
    sb.coordinate(withNormalizedOffset: .init(dx: 0.5, dy: 0.55)).press(forDuration: 2.5); wait(2)
    dump("5b-kilit-duzenle"); shot("5b-kilit-duzenle")
    tapAny(named(sb, "Customize")); wait(2); dump("5c-ozellestir"); shot("5c-ozellestir")
    let pb = XCUIApplication(bundleIdentifier: "com.apple.PosterBoard")
    func d(_ n: String) { try? pb.debugDescription.write(toFile: "\(out)/\(n).pb.txt", atomically: true, encoding: .utf8); dump(n); shot(n) }
    wait(2); d("5d-duzenleyici")
    sb.coordinate(withNormalizedOffset: .init(dx: 0.5, dy: 0.79)).tap(); wait(2.5); d("5e-widget-listesi")
    let cell = pb.cells["Mihrab"].firstMatch
    for _ in 0..<3 where !cell.exists { sb.coordinate(withNormalizedOffset: .init(dx: 0.5, dy: 0.79)).tap(); wait(3) }
    XCTAssertTrue(cell.exists)
    cell.coordinate(withNormalizedOffset: .init(dx: 0.3, dy: 0.3)).tap(); wait(2.5); d("5f-mihrab")
    for (i, tur) in ["Rectangular", "Circular"].enumerated() {
      let w = pb.buttons.matching(NSPredicate(format: "value CONTAINS %@ AND label CONTAINS 'Mihrab'", tur)).firstMatch
      if w.exists { w.coordinate(withNormalizedOffset: .init(dx: 0.5, dy: 0.5)).tap(); wait(2) }
      d("5g-eklendi-\(i)")
    }
    for _ in 0..<2 { tapAny([pb.buttons["Close"].firstMatch, pb.buttons["xmark"].firstMatch], timeout: 2); wait(1) }
    sb.coordinate(withNormalizedOffset: .init(dx: 0.5, dy: 0.25)).tap(); wait(1.5); shot("5h-duzenleyici")
    tapAny([pb.buttons["Done"].firstMatch, sb.buttons["Done"].firstMatch], timeout: 4); wait(3); d("5i-bitti")
    sb.coordinate(withNormalizedOffset: .init(dx: 0.5, dy: 0.5)).tap(); wait(3); shot("5j-kilit-son")
    XCUIDevice.shared.perform(NSSelectorFromString("pressLockButton")); wait(2); XCUIDevice.shared.press(.home); wait(3); shot("5k-kilit-son")
  }

  /// Widget'ta elle Ankara seçilince uygulamanın şehrinden bağımsız Ankara görünmeli
  func test6_eldeSehir() {
    goHome()
    let w = sb.icons.matching(NSPredicate(format: "label == 'Mihrab' AND value == 'Widget'")).firstMatch
    guard w.waitForExistence(timeout: 5) else { XCTFail("widget yok"); return }
    for _ in 0..<4 where !containing(sb, "Edit Widget").exists { w.press(forDuration: 2); wait(2) }
    shot("6a-menu"); dump("6a-menu")
    XCTAssertTrue(tapAny([containing(sb, "Edit Widget")])); wait(2); shot("6b-duzenle"); dump("6b-duzenle")
    XCTAssertTrue(tapAny([containing(sb, "Otomatik")], timeout: 25)); wait(2); shot("6c-liste"); dump("6c-liste")
    let f = sb.searchFields.firstMatch
    if f.waitForExistence(timeout: 3) { f.tap(); f.typeText("Ankara"); wait(2) }
    shot("6d-arama"); dump("6d-arama")
    sb.staticTexts["Ankara"].firstMatch.coordinate(withNormalizedOffset: .init(dx: 0.1, dy: 0.5)).tap(); wait(1.5); shot("6d2-secildi")
    sb.coordinate(withNormalizedOffset: .init(dx: 0.5, dy: 0.95)).tap(); wait(2); shot("6d3-kapandi")
    goHome()
    for i in 0..<3 { wait(8); shot("6e-widget-ankara-\(i)"); dump("6e-widget-ankara-\(i)") }
    XCTAssertTrue(containing(sb, "Ankara").exists)
  }
}
