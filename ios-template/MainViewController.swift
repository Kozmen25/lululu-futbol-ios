import UIKit
import Capacitor

// Uygulamanın kendi yerel eklentilerini (Game Center) Capacitor'a kaydeder.
class MainViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(LululuGameCenterPlugin())
    }
}
