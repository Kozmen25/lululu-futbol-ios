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
    if f.waitForExistence(timeout: 5) { f.tap(); wait(1); f.typeText("Mihrab"); wait(2) }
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
    XCTAssertTrue(tapAny(named(app, "Listeden seç"))); wait(1.5)
    let f = app.textFields.firstMatch
    if f.waitForExistence(timeout: 4) { f.tap(); f.typeText("Bart") }
    wait(1); tapAny([app.staticTexts["Bartın"].firstMatch] + named(app, "Bartın")); wait(2)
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
    tapAny(named(sb, "Lock Screen") + named(sb, "Customize Lock Screen"), timeout: 3); wait(2); dump("5d-bolumler"); shot("5d-bolumler")
  }
}
