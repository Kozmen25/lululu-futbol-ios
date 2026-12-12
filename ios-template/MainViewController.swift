import UIKit
import WebKit
import Capacitor

// Uygulamanın kendi yerel eklentilerini (Game Center) Capacitor'a kaydeder.
// Oyun ekranı hiçbir zaman yakınlaşmaz: iki parmakla tuşlara basmak iOS'ta "yakınlaştır" sanılabiliyordu.
class MainViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(LululuGameCenterPlugin())
        lockZoom()
    }

    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        lockZoom()
    }

    private func lockZoom() {
        guard let scroll = webView?.scrollView else { return }
        scroll.minimumZoomScale = 1
        scroll.maximumZoomScale = 1
        scroll.bouncesZoom = false
        scroll.pinchGestureRecognizer?.isEnabled = false
        if scroll.zoomScale != 1 { scroll.setZoomScale(1, animated: false) }
    }
}
